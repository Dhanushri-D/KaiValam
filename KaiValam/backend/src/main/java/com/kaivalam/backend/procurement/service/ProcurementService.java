package com.kaivalam.backend.procurement.service;

import com.kaivalam.backend.audit.service.AuditService;
import com.kaivalam.backend.common.exception.BadRequestException;
import com.kaivalam.backend.common.exception.ForbiddenException;
import com.kaivalam.backend.common.exception.ResourceNotFoundException;
import com.kaivalam.backend.common.util.CodeGenerator;
import com.kaivalam.backend.common.util.SecurityUtils;
import com.kaivalam.backend.inventory.model.InventoryItem;
import com.kaivalam.backend.inventory.model.InventoryTransaction;
import com.kaivalam.backend.inventory.model.Material;
import com.kaivalam.backend.inventory.repository.InventoryItemRepository;
import com.kaivalam.backend.inventory.repository.InventoryTransactionRepository;
import com.kaivalam.backend.inventory.repository.MaterialRepository;
import com.kaivalam.backend.notification.service.NotificationService;
import com.kaivalam.backend.order.model.Order;
import com.kaivalam.backend.order.repository.OrderRepository;
import com.kaivalam.backend.procurement.dto.SupplierComparisonRow;
import com.kaivalam.backend.procurement.model.*;
import com.kaivalam.backend.procurement.repository.*;
import com.kaivalam.backend.product.model.Product;
import com.kaivalam.backend.product.repository.ProductRepository;
import com.kaivalam.backend.production.model.ProductionPlan;
import com.kaivalam.backend.production.repository.ProductionPlanRepository;
import com.kaivalam.backend.security.UserPrincipal;
import com.kaivalam.backend.supplier.model.SupplierProfile;
import com.kaivalam.backend.supplier.repository.SupplierProfileRepository;
import com.kaivalam.backend.user.model.Role;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProcurementService {

    private final MaterialRepository materialRepository;
    private final InventoryItemRepository inventoryItemRepository;
    private final InventoryTransactionRepository transactionRepository;
    private final SupplierProfileRepository supplierProfileRepository;
    private final SupplierMaterialListingRepository listingRepository;
    private final SupplierQuoteRepository supplierQuoteRepository;
    private final ExternalSupplierQuoteRepository externalQuoteRepository;
    private final PurchaseRequestRepository purchaseRequestRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;
    private final GoodsReceiptRepository goodsReceiptRepository;
    private final BulkProcurementGroupRepository bulkGroupRepository;
    private final ProductionPlanRepository productionPlanRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final NotificationService notificationService;
    private final AuditService auditService;

    public SupplierMaterialListing upsertSupplierListing(
            String materialId,
            BigDecimal unitPrice,
            BigDecimal bulkPrice,
            double bulkMinQty,
            double availableQty,
            String qualityGrade,
            BigDecimal deliveryCharge,
            int deliveryDays,
            String notes
    ) {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        SupplierProfile supplier = supplierProfileRepository.findByUserId(current.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Supplier profile not found."));
        Material mat = materialRepository.findById(materialId)
                .orElseThrow(() -> new ResourceNotFoundException("Material not found."));

        SupplierMaterialListing listing = listingRepository
                .findBySupplierProfileIdAndMaterialId(supplier.getId(), mat.getId())
                .orElseGet(() -> SupplierMaterialListing.builder()
                        .listingCode(CodeGenerator.nextCode("LST"))
                        .supplierProfileId(supplier.getId())
                        .materialId(mat.getId())
                        .build());

        listing.setSupplierNameSnapshot(supplier.getBusinessName());
        listing.setSupplierLocationSnapshot(supplier.getVillageOrCity() + ", " + supplier.getState());
        listing.setMaterialCode(mat.getMaterialCode());
        listing.setMaterialName(mat.getName());
        listing.setUnit(mat.getUnit());
        listing.setUnitPrice(unitPrice);
        listing.setBulkPrice(bulkPrice != null ? bulkPrice : unitPrice);
        listing.setBulkMinQty(Math.max(1, bulkMinQty));
        listing.setAvailableQty(Math.max(0, availableQty));
        listing.setQualityGrade(qualityGrade != null ? qualityGrade : "Grade A");
        listing.setDeliveryCharge(deliveryCharge != null ? deliveryCharge : BigDecimal.ZERO);
        listing.setDeliveryDays(Math.max(1, deliveryDays));
        listing.setNotes(notes);
        listing.setActive(true);

        return listingRepository.save(listing);
    }

    public ExternalSupplierQuote addExternalQuote(
            String supplierName,
            String contactNumber,
            String location,
            String materialId,
            BigDecimal unitPrice,
            double availableQty,
            String qualityGrade,
            BigDecimal deliveryCharge,
            LocalDate expectedDeliveryDate,
            int deliveryDays,
            String notes
    ) {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        Material mat = materialRepository.findById(materialId)
                .orElseThrow(() -> new ResourceNotFoundException("Material not found."));
        requireMaterialAccess(mat, current);

        int days = deliveryDays > 0 ? deliveryDays : 1;
        LocalDate expDate = expectedDeliveryDate != null ? expectedDeliveryDate : LocalDate.now().plusDays(days);

        ExternalSupplierQuote quote = ExternalSupplierQuote.builder()
                .quoteCode(CodeGenerator.nextCode("EXT-QT"))
                .supplierName(supplierName.trim())
                .contactNumber(contactNumber.trim())
                .location(location.trim())
                .materialId(mat.getId())
                .materialName(mat.getName())
                .unit(mat.getUnit())
                .unitPrice(unitPrice)
                .availableQty(Math.max(0, availableQty))
                .qualityGrade(qualityGrade != null ? qualityGrade : "Grade A")
                .deliveryCharge(deliveryCharge != null ? deliveryCharge : BigDecimal.ZERO)
                .expectedDeliveryDate(expDate)
                .deliveryDays(days)
                .notes(notes)
                .enteredByUserId(current.getId())
                .build();

        return externalQuoteRepository.save(quote);
    }

    public ExternalSupplierQuote updateExternalQuote(
            String quoteId,
            String supplierName,
            String contactNumber,
            String location,
            String materialId,
            BigDecimal unitPrice,
            double availableQty,
            String qualityGrade,
            BigDecimal deliveryCharge,
            LocalDate expectedDeliveryDate,
            int deliveryDays,
            String notes
    ) {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        ExternalSupplierQuote quote = externalQuoteRepository.findById(quoteId)
                .orElseThrow(() -> new ResourceNotFoundException("External supplier quote not found."));
        requireExternalQuoteAccess(quote, current);
        Material mat = materialRepository.findById(materialId)
                .orElseThrow(() -> new ResourceNotFoundException("Material not found."));
        requireMaterialAccess(mat, current);

        int days = deliveryDays > 0 ? deliveryDays : 1;
        quote.setSupplierName(supplierName.trim());
        quote.setContactNumber(contactNumber.trim());
        quote.setLocation(location.trim());
        quote.setMaterialId(mat.getId());
        quote.setMaterialName(mat.getName());
        quote.setUnit(mat.getUnit());
        quote.setUnitPrice(unitPrice);
        quote.setAvailableQty(Math.max(0, availableQty));
        quote.setQualityGrade(qualityGrade != null ? qualityGrade : "Grade A");
        quote.setDeliveryCharge(deliveryCharge != null ? deliveryCharge : BigDecimal.ZERO);
        quote.setExpectedDeliveryDate(expectedDeliveryDate != null ? expectedDeliveryDate : LocalDate.now().plusDays(days));
        quote.setDeliveryDays(days);
        quote.setNotes(notes);
        return externalQuoteRepository.save(quote);
    }

    public void deleteExternalQuote(String quoteId) {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        ExternalSupplierQuote quote = externalQuoteRepository.findById(quoteId)
                .orElseThrow(() -> new ResourceNotFoundException("External supplier quote not found."));
        requireExternalQuoteAccess(quote, current);
        externalQuoteRepository.delete(quote);
    }

    public PurchaseRequest createManualPurchaseRequest(String productName, int orderQty, List<PurchaseRequest.MrpLine> lines) {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        if (orderQty < 1 || lines == null || lines.isEmpty()) {
            throw new BadRequestException("A positive order quantity and at least one material are required.");
        }

        List<PurchaseRequest.MrpLine> ownedLines = lines.stream().map(line -> {
            Material material = materialRepository.findById(line.getMaterialId())
                    .orElseThrow(() -> new ResourceNotFoundException("Material not found."));
            requireMaterialAccess(material, current);
            if (line.getRequiredQty() <= 0) {
                throw new BadRequestException("Required material quantities must be positive.");
            }
            return PurchaseRequest.MrpLine.builder()
                    .materialId(material.getId())
                    .materialCode(material.getMaterialCode())
                    .materialName(material.getName())
                    .unit(material.getUnit())
                    .requiredQty(line.getRequiredQty())
                    .build();
        }).toList();

        return purchaseRequestRepository.save(PurchaseRequest.builder()
                .requestCode(CodeGenerator.nextCode("MRP"))
                .orderCode("MANUAL")
                .productName(productName != null && !productName.isBlank() ? productName.trim() : "Manual requirement")
                .orderQty(orderQty)
                .lines(ownedLines)
                .status("SHORTAGE_DETECTED")
                .createdByUserId(current.getId())
                .build());
    }

    public PurchaseRequest updateManualPurchaseRequestLine(String requestId, String materialId, double requiredQty) {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        PurchaseRequest request = purchaseRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Material requirement not found."));
        requirePurchaseRequestAccess(request, current);
        requireManualPurchaseRequest(request);
        if (requiredQty <= 0) throw new BadRequestException("Required quantity must be positive.");
        PurchaseRequest.MrpLine line = request.getLines().stream()
                .filter(item -> item.getMaterialId().equals(materialId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Material requirement line not found."));
        line.setRequiredQty(requiredQty);
        return purchaseRequestRepository.save(request);
    }

    public void deleteManualPurchaseRequest(String requestId) {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        PurchaseRequest request = purchaseRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Material requirement not found."));
        requirePurchaseRequestAccess(request, current);
        requireManualPurchaseRequest(request);
        purchaseRequestRepository.delete(request);
    }

    public List<SupplierComparisonRow> compareQuotes(String materialId, double requestedQty) {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        Material material = materialRepository.findById(materialId)
                .orElseThrow(() -> new ResourceNotFoundException("Material not found."));
        requireMaterialAccess(material, current);
        double qty = Math.max(1.0, requestedQty);
        BigDecimal qtyBd = BigDecimal.valueOf(qty);

        List<SupplierComparisonRow> rows = new ArrayList<>();

        // Registered supplier catalog listings
        for (SupplierMaterialListing l : listingRepository.findByMaterialIdAndActiveTrue(materialId)) {
            BigDecimal effectivePrice = (qty >= l.getBulkMinQty() && l.getBulkPrice() != null)
                    ? l.getBulkPrice()
                    : l.getUnitPrice();
            BigDecimal matCost = effectivePrice.multiply(qtyBd).setScale(2, RoundingMode.HALF_UP);
            BigDecimal delivery = l.getDeliveryCharge() != null ? l.getDeliveryCharge() : BigDecimal.ZERO;
            BigDecimal total = matCost.add(delivery).setScale(2, RoundingMode.HALF_UP);

            rows.add(SupplierComparisonRow.builder()
                    .quoteId(l.getId())
                    .quoteCode(l.getListingCode())
                    .supplierSourceType("REGISTERED")
                    .supplierProfileId(l.getSupplierProfileId())
                    .supplierName(l.getSupplierNameSnapshot())
                    .location(l.getSupplierLocationSnapshot())
                    .materialId(l.getMaterialId())
                    .materialName(l.getMaterialName())
                    .unit(l.getUnit())
                    .requestedQty(qty)
                    .unitPrice(l.getUnitPrice())
                    .effectiveUnitPrice(effectivePrice)
                    .materialCost(matCost)
                    .deliveryCharge(delivery)
                    .totalLandedCost(total)
                    .availableQty(l.getAvailableQty())
                    .qualityGrade(l.getQualityGrade())
                    .deliveryDays(l.getDeliveryDays())
                    .expectedDeliveryDate(LocalDate.now().plusDays(l.getDeliveryDays()))
                    .reliabilityScore(4.8)
                    .sufficientStock(l.getAvailableQty() >= qty)
                    .notes(l.getNotes())
                    .build());
        }

        // Registered supplier quote snapshots
        for (SupplierQuote q : supplierQuoteRepository.findByMaterialId(materialId)) {
            BigDecimal effectivePrice = (qty >= q.getBulkMinQty() && q.getBulkPrice() != null)
                    ? q.getBulkPrice()
                    : q.getUnitPrice();
            BigDecimal matCost = effectivePrice.multiply(qtyBd).setScale(2, RoundingMode.HALF_UP);
            BigDecimal delivery = q.getDeliveryCharge() != null ? q.getDeliveryCharge() : BigDecimal.ZERO;
            BigDecimal total = matCost.add(delivery).setScale(2, RoundingMode.HALF_UP);

            rows.add(SupplierComparisonRow.builder()
                    .quoteId(q.getId())
                    .quoteCode(q.getQuoteCode())
                    .supplierSourceType("REGISTERED")
                    .supplierProfileId(q.getSupplierProfileId())
                    .supplierName(q.getSupplierName())
                    .location(q.getLocation())
                    .materialId(q.getMaterialId())
                    .materialName(q.getMaterialName())
                    .unit(q.getUnit())
                    .requestedQty(qty)
                    .unitPrice(q.getUnitPrice())
                    .effectiveUnitPrice(effectivePrice)
                    .materialCost(matCost)
                    .deliveryCharge(delivery)
                    .totalLandedCost(total)
                    .availableQty(q.getAvailableQty())
                    .qualityGrade(q.getQualityGrade())
                    .deliveryDays(q.getDeliveryDays())
                    .expectedDeliveryDate(LocalDate.now().plusDays(q.getDeliveryDays()))
                    .reliabilityScore(q.getReliabilityScore())
                    .sufficientStock(q.getAvailableQty() >= qty)
                    .notes(q.getNotes())
                    .build());
        }

        // External quotes are private to the artisan who entered them.
        List<ExternalSupplierQuote> externalQuotes = current.getRole() == Role.ARTISAN
                ? externalQuoteRepository.findByMaterialIdAndEnteredByUserId(materialId, current.getId())
                : externalQuoteRepository.findByMaterialId(materialId);
        for (ExternalSupplierQuote eq : externalQuotes) {
            BigDecimal matCost = eq.getUnitPrice().multiply(qtyBd).setScale(2, RoundingMode.HALF_UP);
            BigDecimal delivery = eq.getDeliveryCharge() != null ? eq.getDeliveryCharge() : BigDecimal.ZERO;
            BigDecimal total = matCost.add(delivery).setScale(2, RoundingMode.HALF_UP);

            rows.add(SupplierComparisonRow.builder()
                    .quoteId(eq.getId())
                    .quoteCode(eq.getQuoteCode())
                    .supplierSourceType("EXTERNAL")
                    .supplierName(eq.getSupplierName())
                    .contactNumber(eq.getContactNumber())
                    .location(eq.getLocation())
                    .materialId(eq.getMaterialId())
                    .materialName(eq.getMaterialName())
                    .unit(eq.getUnit())
                    .requestedQty(qty)
                    .unitPrice(eq.getUnitPrice())
                    .effectiveUnitPrice(eq.getUnitPrice())
                    .materialCost(matCost)
                    .deliveryCharge(delivery)
                    .totalLandedCost(total)
                    .availableQty(eq.getAvailableQty())
                    .qualityGrade(eq.getQualityGrade())
                    .deliveryDays(eq.getDeliveryDays())
                    .expectedDeliveryDate(eq.getExpectedDeliveryDate())
                    .reliabilityScore(4.5)
                    .sufficientStock(eq.getAvailableQty() >= qty)
                    .notes(eq.getNotes())
                    .build());
        }

        rows.sort(Comparator.comparing(SupplierComparisonRow::getTotalLandedCost));
        return rows;
    }

    /**
     * Creating a Purchase Order NEVER increases usable inventory.
     * Usable stock only increases upon confirmed Goods Receipt of accepted quantities.
     */
    public PurchaseOrder createPurchaseOrder(
            String materialId,
            String supplierSourceType,
            String supplierProfileId,
            String externalQuoteId,
            String supplierName,
            String supplierContact,
            double orderedQty,
            BigDecimal unitPrice,
            BigDecimal deliveryCharge,
            LocalDate expectedDate,
            String notes
    ) {
        if (orderedQty <= 0) {
            throw new BadRequestException("Ordered quantity must be positive.");
        }
        Material mat = materialRepository.findById(materialId)
                .orElseThrow(() -> new ResourceNotFoundException("Material not found."));

        UserPrincipal current = SecurityUtils.requireCurrentUser();
        requireMaterialAccess(mat, current);
        String sourceType = "EXTERNAL".equalsIgnoreCase(supplierSourceType) ? "EXTERNAL" : "REGISTERED";

        String resolvedSupplierName = supplierName;
        String resolvedContact = supplierContact;
        if ("REGISTERED".equals(sourceType) && supplierProfileId != null && !supplierProfileId.isBlank()) {
            SupplierProfile sp = supplierProfileRepository.findById(supplierProfileId)
                    .orElseThrow(() -> new ResourceNotFoundException("Registered supplier not found."));
            resolvedSupplierName = sp.getBusinessName();
            resolvedContact = sp.getPhone();
        } else if ("EXTERNAL".equals(sourceType) && externalQuoteId != null && !externalQuoteId.isBlank()) {
            ExternalSupplierQuote eq = externalQuoteRepository.findById(externalQuoteId)
                    .orElseThrow(() -> new ResourceNotFoundException("External supplier quote not found."));
            requireExternalQuoteAccess(eq, current);
            resolvedSupplierName = eq.getSupplierName();
            resolvedContact = eq.getContactNumber();
        }

        if (resolvedSupplierName == null || resolvedSupplierName.isBlank()) {
            throw new BadRequestException("Supplier name is required.");
        }

        BigDecimal delivery = deliveryCharge != null ? deliveryCharge : BigDecimal.ZERO;
        BigDecimal totalCost = unitPrice.multiply(BigDecimal.valueOf(orderedQty))
                .add(delivery)
                .setScale(2, RoundingMode.HALF_UP);

        PurchaseOrder po = PurchaseOrder.builder()
                .poCode(CodeGenerator.nextCode("PO"))
                .materialId(mat.getId())
                .materialCode(mat.getMaterialCode())
                .materialNameSnapshot(mat.getName())
                .unit(mat.getUnit())
                .supplierSourceType(sourceType)
                .supplierProfileId("REGISTERED".equals(sourceType) ? supplierProfileId : null)
                .externalQuoteId("EXTERNAL".equals(sourceType) ? externalQuoteId : null)
                .supplierNameSnapshot(resolvedSupplierName.trim())
                .supplierContactSnapshot(resolvedContact)
                .orderedQty(orderedQty)
                .unitPrice(unitPrice)
                .deliveryCharge(delivery)
                .totalCost(totalCost)
                .orderDate(LocalDate.now())
                .expectedDate(expectedDate != null ? expectedDate : LocalDate.now().plusDays(2))
                .status("EXTERNAL".equals(sourceType) ? "DISPATCHED" : "REQUESTED")
                .paymentStatus("PENDING")
                .createdByUserId(current.getId())
                .notes(notes)
                .build();

        PurchaseOrder saved = purchaseOrderRepository.save(po);
        if ("REGISTERED".equals(sourceType) && supplierProfileId != null) {
            supplierProfileRepository.findById(supplierProfileId).ifPresent(sp -> {
                if (sp.getUserId() != null) {
                    notificationService.notifyUser(sp.getUserId(), "SUPPLIER",
                            "New Purchase Order " + saved.getPoCode(),
                            orderedQty + " " + mat.getUnit() + " " + mat.getName(),
                            "/supplier");
                }
            });
        }
        return saved;
    }

    public PurchaseOrder updatePurchaseOrder(
            String poId,
            String materialId,
            String supplierSourceType,
            String supplierProfileId,
            String externalQuoteId,
            String supplierName,
            String supplierContact,
            double orderedQty,
            BigDecimal unitPrice,
            BigDecimal deliveryCharge,
            LocalDate expectedDate,
            String notes
    ) {
        if (orderedQty <= 0) throw new BadRequestException("Ordered quantity must be positive.");
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        PurchaseOrder po = purchaseOrderRepository.findById(poId)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase order not found."));
        requirePurchaseOrderAccess(po, current);
        if (po.getReceivedQty() > 0) {
            throw new BadRequestException("A purchase order cannot be edited after goods have been received.");
        }

        Material material = materialRepository.findById(materialId)
                .orElseThrow(() -> new ResourceNotFoundException("Material not found."));
        requireMaterialAccess(material, current);
        String sourceType = "EXTERNAL".equalsIgnoreCase(supplierSourceType) ? "EXTERNAL" : "REGISTERED";
        String resolvedSupplierName = supplierName;
        String resolvedContact = supplierContact;
        if ("REGISTERED".equals(sourceType) && supplierProfileId != null && !supplierProfileId.isBlank()) {
            SupplierProfile supplier = supplierProfileRepository.findById(supplierProfileId)
                    .orElseThrow(() -> new ResourceNotFoundException("Registered supplier not found."));
            resolvedSupplierName = supplier.getBusinessName();
            resolvedContact = supplier.getPhone();
        } else if ("EXTERNAL".equals(sourceType) && externalQuoteId != null && !externalQuoteId.isBlank()) {
            ExternalSupplierQuote quote = externalQuoteRepository.findById(externalQuoteId)
                    .orElseThrow(() -> new ResourceNotFoundException("External supplier quote not found."));
            requireExternalQuoteAccess(quote, current);
            resolvedSupplierName = quote.getSupplierName();
            resolvedContact = quote.getContactNumber();
        }
        if (resolvedSupplierName == null || resolvedSupplierName.isBlank()) {
            throw new BadRequestException("Supplier name is required.");
        }

        BigDecimal delivery = deliveryCharge != null ? deliveryCharge : BigDecimal.ZERO;
        po.setMaterialId(material.getId());
        po.setMaterialCode(material.getMaterialCode());
        po.setMaterialNameSnapshot(material.getName());
        po.setUnit(material.getUnit());
        po.setSupplierSourceType(sourceType);
        po.setSupplierProfileId("REGISTERED".equals(sourceType) ? supplierProfileId : null);
        po.setExternalQuoteId("EXTERNAL".equals(sourceType) ? externalQuoteId : null);
        po.setSupplierNameSnapshot(resolvedSupplierName.trim());
        po.setSupplierContactSnapshot(resolvedContact);
        po.setOrderedQty(orderedQty);
        po.setUnitPrice(unitPrice);
        po.setDeliveryCharge(delivery);
        po.setTotalCost(unitPrice.multiply(BigDecimal.valueOf(orderedQty)).add(delivery).setScale(2, RoundingMode.HALF_UP));
        po.setExpectedDate(expectedDate != null ? expectedDate : LocalDate.now().plusDays(2));
        po.setNotes(notes);
        return purchaseOrderRepository.save(po);
    }

    public void deletePurchaseOrder(String poId) {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        PurchaseOrder po = purchaseOrderRepository.findById(poId)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase order not found."));
        requirePurchaseOrderAccess(po, current);
        if (po.getReceivedQty() > 0) {
            throw new BadRequestException("A purchase order cannot be deleted after goods have been received.");
        }
        purchaseOrderRepository.delete(po);
    }

    public PurchaseOrder updatePoStatus(String poId, String nextStatus) {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        PurchaseOrder po = purchaseOrderRepository.findById(poId)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase order not found."));

        if (current.getRole() == Role.SUPPLIER) {
            SupplierProfile sp = supplierProfileRepository.findByUserId(current.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Supplier profile not found."));
            if (!sp.getId().equals(po.getSupplierProfileId())) {
                throw new ForbiddenException("You can only update your own purchase orders.");
            }
            if (!List.of("SUPPLIER_ACCEPTED", "PROCESSING", "DISPATCHED", "CANCELLED").contains(nextStatus)) {
                throw new BadRequestException("Suppliers can only set status to SUPPLIER_ACCEPTED, PROCESSING, DISPATCHED, or CANCELLED.");
            }
        }

        po.setStatus(nextStatus);
        return purchaseOrderRepository.save(po);
    }

    /**
     * Goods Receipt Verification:
     * Only acceptedQty increments InventoryItem.availableQty. Rejected quantities never enter usable stock.
     */
    public GoodsReceipt confirmGoodsReceipt(
            String poId,
            double receivedQty,
            double acceptedQty,
            double rejectedQty,
            BigDecimal actualUnitPrice,
            String invoiceRef,
            String notes,
            String idempotencyKey
    ) {
        if (receivedQty <= 0 || acceptedQty < 0 || rejectedQty < 0) {
            throw new BadRequestException("Goods receipt quantities must be valid non-negative numbers.");
        }
        if (Math.abs((acceptedQty + rejectedQty) - receivedQty) > 0.001) {
            throw new BadRequestException("Accepted quantity + rejected quantity must equal received quantity.");
        }

        UserPrincipal current = SecurityUtils.requireCurrentUser();
        PurchaseOrder po = purchaseOrderRepository.findById(poId)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase order not found."));
        requirePurchaseOrderAccess(po, current);
        if (idempotencyKey != null && !idempotencyKey.isBlank()) {
            var existing = goodsReceiptRepository.findByIdempotencyKey(idempotencyKey.trim());
            if (existing.isPresent()) {
                if (!po.getId().equals(existing.get().getPurchaseOrderId())) {
                    throw new BadRequestException("The idempotency key was already used for another purchase order.");
                }
                return existing.get();
            }
        }

        if ("CANCELLED".equals(po.getStatus())) {
            throw new BadRequestException("Cannot receive goods for a cancelled purchase order.");
        }

        BigDecimal effectivePrice = actualUnitPrice != null ? actualUnitPrice : po.getUnitPrice();

        GoodsReceipt receipt = goodsReceiptRepository.save(GoodsReceipt.builder()
                .grnCode(CodeGenerator.nextCode("GRN"))
                .purchaseOrderId(po.getId())
                .poCode(po.getPoCode())
                .materialId(po.getMaterialId())
                .receivedQty(receivedQty)
                .acceptedQty(acceptedQty)
                .rejectedQty(rejectedQty)
                .actualUnitPrice(effectivePrice)
                .invoiceRef(invoiceRef)
                .notes(notes)
                .verifiedByUserId(current.getId())
                .idempotencyKey(idempotencyKey != null && !idempotencyKey.isBlank() ? idempotencyKey.trim() : null)
                .receivedAt(Instant.now())
                .build());

        po.setReceivedQty(round2(po.getReceivedQty() + receivedQty));
        po.setAcceptedQty(round2(po.getAcceptedQty() + acceptedQty));
        po.setRejectedQty(round2(po.getRejectedQty() + rejectedQty));
        po.setUnitPrice(effectivePrice);
        po.setStatus(po.getReceivedQty() >= po.getOrderedQty() ? "RECEIVED" : "PARTIALLY_RECEIVED");
        po.setPaymentStatus("PAID");
        purchaseOrderRepository.save(po);

        if (acceptedQty > 0) {
            InventoryItem item = inventoryItemRepository.findByMaterialId(po.getMaterialId())
                    .orElseThrow(() -> new ResourceNotFoundException("Inventory item not found for material."));
            item.setAvailableQty(round2(item.getAvailableQty() + acceptedQty));
            item.setLastPurchaseDate(LocalDate.now());
            inventoryItemRepository.save(item);

            materialRepository.findById(po.getMaterialId()).ifPresent(mat -> {
                mat.setAvgPurchasePrice(effectivePrice);
                materialRepository.save(mat);
            });

            transactionRepository.save(InventoryTransaction.builder()
                    .transactionCode(CodeGenerator.nextCode("TXN"))
                    .inventoryItemId(item.getId())
                    .materialId(po.getMaterialId())
                    .materialCode(po.getMaterialCode())
                    .materialName(po.getMaterialNameSnapshot())
                    .unit(po.getUnit())
                    .type("GOODS_RECEIPT")
                    .quantityDelta(acceptedQty)
                    .reservedDelta(0.0)
                    .balanceAfter(item.getAvailableQty())
                    .referenceType("GOODS_RECEIPT")
                    .referenceCode(receipt.getGrnCode() + " / " + po.getPoCode())
                    .performedByUserId(current.getId())
                    .note("Accepted " + acceptedQty + " " + po.getUnit() + " (rejected " + rejectedQty + " excluded)")
                    .build());

            reevaluateWaitingProductionPlans();
        }

        auditService.log(current.getId(), current.getRole().name(), "GOODS_RECEIPT_CONFIRMED",
                "PurchaseOrder", po.getId(),
                "GRN " + receipt.getGrnCode() + ": accepted=" + acceptedQty + ", rejected=" + rejectedQty, null);

        return receipt;
    }

    private void reevaluateWaitingProductionPlans() {
        List<ProductionPlan> waiting = productionPlanRepository.findByStatus("WAITING_FOR_MATERIALS");
        if (waiting.isEmpty()) return;

        Map<String, InventoryItem> invByMat = inventoryItemRepository.findAll().stream()
                .collect(Collectors.toMap(InventoryItem::getMaterialId, i -> i, (a, b) -> a));

        for (ProductionPlan plan : waiting) {
            Product product = productRepository.findById(plan.getProductId()).orElse(null);
            if (product == null) continue;
            boolean hasShortage = product.getBom().stream().anyMatch(line -> {
                InventoryItem item = invByMat.get(line.getMaterialId());
                double usable = item != null ? item.getUsableQty() : 0.0;
                return usable < (line.getQtyPerUnit() * plan.getRequiredQty());
            });
            if (!hasShortage) {
                plan.setStatus("READY_FOR_PRODUCTION");
                productionPlanRepository.save(plan);
                if (plan.getOrderId() != null) {
                    orderRepository.findById(plan.getOrderId()).ifPresent(ord -> {
                        if ("MATERIALS_REQUIRED".equals(ord.getStatus()) || "WAITING_FOR_MATERIALS".equals(ord.getStatus())) {
                            ord.setStatus("CONFIRMED");
                            ord.getTimeline().add(Order.TimelineEvent.builder()
                                    .status("CONFIRMED")
                                    .timestamp(Instant.now())
                                    .note("Materials replenished via Goods Receipt — ready for production")
                                    .build());
                            orderRepository.save(ord);
                        }
                    });
                }
            }
        }
    }

    public BulkProcurementGroup createBulkGroup(
            String title,
            String materialId,
            BigDecimal individualUnitPrice,
            BigDecimal bulkUnitPrice,
            String selectedSupplierName,
            List<BulkProcurementGroup.BulkParticipant> participants
    ) {
        Material mat = materialRepository.findById(materialId)
                .orElseThrow(() -> new ResourceNotFoundException("Material not found."));
        return bulkGroupRepository.save(BulkProcurementGroup.builder()
                .groupCode(CodeGenerator.nextCode("BLK"))
                .title(title.trim())
                .materialId(mat.getId())
                .materialName(mat.getName())
                .unit(mat.getUnit())
                .individualUnitPrice(individualUnitPrice)
                .bulkUnitPrice(bulkUnitPrice)
                .selectedSupplierName(selectedSupplierName)
                .participants(participants != null ? participants : List.of())
                .status("OPEN_FOR_CONFIRMATION")
                .build());
    }

    private double round2(double v) {
        return Math.round(v * 100.0) / 100.0;
    }

    private void requireMaterialAccess(Material material, UserPrincipal current) {
        if (current.getRole() == Role.ARTISAN
                && !current.getId().equals(material.getCreatedByUserId())) {
            throw new ForbiddenException("You can only manage materials in your own inventory.");
        }
    }

    private void requireExternalQuoteAccess(ExternalSupplierQuote quote, UserPrincipal current) {
        if (current.getRole() == Role.ARTISAN
                && !current.getId().equals(quote.getEnteredByUserId())) {
            throw new ForbiddenException("You can only manage external quotes you entered.");
        }
    }

    private void requirePurchaseOrderAccess(PurchaseOrder purchaseOrder, UserPrincipal current) {
        if (current.getRole() == Role.ARTISAN
                && !current.getId().equals(purchaseOrder.getCreatedByUserId())) {
            throw new ForbiddenException("You can only manage your own purchase orders.");
        }
    }

    private void requirePurchaseRequestAccess(PurchaseRequest request, UserPrincipal current) {
        if (current.getRole() == Role.ARTISAN
                && !current.getId().equals(request.getCreatedByUserId())) {
            throw new ForbiddenException("You can only manage your own material requirements.");
        }
    }

    private void requireManualPurchaseRequest(PurchaseRequest request) {
        if (request.getOrderId() != null && !request.getOrderId().isBlank()) {
            throw new BadRequestException("Order-generated material requirements cannot be edited or deleted.");
        }
    }
}

