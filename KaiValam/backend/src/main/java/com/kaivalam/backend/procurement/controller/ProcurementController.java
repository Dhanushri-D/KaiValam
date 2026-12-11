package com.kaivalam.backend.procurement.controller;

import com.kaivalam.backend.common.constants.AppConstants;
import com.kaivalam.backend.common.exception.ResourceNotFoundException;
import com.kaivalam.backend.common.response.ApiResponse;
import com.kaivalam.backend.common.util.SecurityUtils;
import com.kaivalam.backend.procurement.dto.SupplierComparisonRow;
import com.kaivalam.backend.procurement.model.*;
import com.kaivalam.backend.procurement.repository.*;
import com.kaivalam.backend.procurement.service.ProcurementService;
import com.kaivalam.backend.security.UserPrincipal;
import com.kaivalam.backend.supplier.model.SupplierProfile;
import com.kaivalam.backend.supplier.repository.SupplierProfileRepository;
import com.kaivalam.backend.user.model.Role;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping(AppConstants.API_V1)
@RequiredArgsConstructor
@Tag(name = "Procurement", description = "Supplier listings, external quotes, price comparison, POs, and goods receipts")
public class ProcurementController {

    private final ProcurementService procurementService;
    private final SupplierMaterialListingRepository listingRepository;
    private final ExternalSupplierQuoteRepository externalQuoteRepository;
    private final PurchaseRequestRepository purchaseRequestRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;
    private final GoodsReceiptRepository goodsReceiptRepository;
    private final BulkProcurementGroupRepository bulkGroupRepository;
    private final SupplierProfileRepository supplierProfileRepository;

    @GetMapping("/supplier-listings/mine")
    @PreAuthorize("hasRole('SUPPLIER')")
    @Operation(summary = "List material listings for current supplier")
    public ApiResponse<List<SupplierMaterialListing>> myListings() {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        SupplierProfile sp = supplierProfileRepository.findByUserId(current.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Supplier profile not found."));
        return ApiResponse.ok(listingRepository.findBySupplierProfileId(sp.getId()));
    }

    @PostMapping("/supplier-listings")
    @PreAuthorize("hasRole('SUPPLIER')")
    @Operation(summary = "Create or update supplier material listing and pricing")
    public ApiResponse<SupplierMaterialListing> upsertListing(@Valid @RequestBody SaveListingRequest req) {
        return ApiResponse.ok("Material listing saved", procurementService.upsertSupplierListing(
                req.getMaterialId(), req.getUnitPrice(), req.getBulkPrice(), req.getBulkMinQty(),
                req.getAvailableQty(), req.getQualityGrade(), req.getDeliveryCharge(),
                req.getDeliveryDays(), req.getNotes()
        ));
    }

    @GetMapping("/external-supplier-quotes")
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "List unregistered external supplier quotes")
    public ApiResponse<List<ExternalSupplierQuote>> listExternalQuotes() {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        return ApiResponse.ok(current.getRole() == Role.ARTISAN
                ? externalQuoteRepository.findByEnteredByUserId(current.getId())
                : externalQuoteRepository.findAll());
    }

    @PostMapping("/external-supplier-quotes")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "Record a manual quotation from an unregistered local supplier")
    public ApiResponse<ExternalSupplierQuote> addExternalQuote(@Valid @RequestBody CreateExternalQuoteRequest req) {
        return ApiResponse.ok("External supplier quotation saved", procurementService.addExternalQuote(
                req.getSupplierName(), req.getContactNumber(), req.getLocation(), req.getMaterialId(),
                req.getUnitPrice(), req.getAvailableQty(), req.getQualityGrade(), req.getDeliveryCharge(),
                req.getExpectedDeliveryDate(), req.getDeliveryDays(), req.getNotes()
        ));
    }

    @PutMapping("/external-supplier-quotes/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "Update an owned external supplier quote")
    public ApiResponse<ExternalSupplierQuote> updateExternalQuote(
            @PathVariable String id,
            @Valid @RequestBody CreateExternalQuoteRequest req
    ) {
        return ApiResponse.ok("External supplier quotation updated", procurementService.updateExternalQuote(
                id, req.getSupplierName(), req.getContactNumber(), req.getLocation(), req.getMaterialId(),
                req.getUnitPrice(), req.getAvailableQty(), req.getQualityGrade(), req.getDeliveryCharge(),
                req.getExpectedDeliveryDate(), req.getDeliveryDays(), req.getNotes()
        ));
    }

    @DeleteMapping("/external-supplier-quotes/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "Delete an owned external supplier quote")
    public ApiResponse<Void> deleteExternalQuote(@PathVariable String id) {
        procurementService.deleteExternalQuote(id);
        return ApiResponse.ok("External supplier quotation deleted", null);
    }

    @GetMapping("/procurement/compare")
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "Compare registered and external supplier quotes by landed cost, quality, stock, and delivery")
    public ApiResponse<List<SupplierComparisonRow>> compare(
            @RequestParam String materialId,
            @RequestParam(defaultValue = "1") double quantity
    ) {
        return ApiResponse.ok(procurementService.compareQuotes(materialId, quantity));
    }

    @GetMapping("/purchase-requests")
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "List MRP purchase requests")
    public ApiResponse<List<PurchaseRequest>> listPurchaseRequests() {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        return ApiResponse.ok(current.getRole() == Role.ARTISAN
                ? purchaseRequestRepository.findByCreatedByUserIdOrderByCreatedAtDesc(current.getId())
                : purchaseRequestRepository.findAll());
    }

    @PostMapping("/purchase-requests")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "Create a material requirement for owned materials")
    public ApiResponse<PurchaseRequest> createPurchaseRequest(@Valid @RequestBody CreatePurchaseRequestRequest req) {
        return ApiResponse.ok("Material requirement created",
                procurementService.createManualPurchaseRequest(req.getProductName(), req.getOrderQty(), req.getLines()));
    }

    @PatchMapping("/purchase-requests/{id}/lines/{materialId}")
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "Update a material requirement quantity")
    public ApiResponse<PurchaseRequest> updatePurchaseRequestLine(
            @PathVariable String id,
            @PathVariable String materialId,
            @Valid @RequestBody UpdatePurchaseRequestLineRequest req
    ) {
        return ApiResponse.ok("Material requirement updated",
                procurementService.updateManualPurchaseRequestLine(id, materialId, req.getRequiredQty()));
    }

    @DeleteMapping("/purchase-requests/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "Delete an owned manual material requirement")
    public ApiResponse<Void> deletePurchaseRequest(@PathVariable String id) {
        procurementService.deleteManualPurchaseRequest(id);
        return ApiResponse.ok("Material requirement deleted", null);
    }

    @GetMapping("/purchase-orders")
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN','SUPPLIER')")
    @Operation(summary = "List purchase orders (filtered to supplier's own POs for SUPPLIER role)")
    public ApiResponse<List<PurchaseOrder>> listPurchaseOrders() {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        if (current.getRole() == Role.SUPPLIER) {
            SupplierProfile sp = supplierProfileRepository.findByUserId(current.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Supplier profile not found."));
            return ApiResponse.ok(purchaseOrderRepository.findBySupplierProfileIdOrderByCreatedAtDesc(sp.getId()));
        }
        if (current.getRole() == Role.ARTISAN) {
            return ApiResponse.ok(purchaseOrderRepository.findByCreatedByUserIdOrderByCreatedAtDesc(current.getId()));
        }
        return ApiResponse.ok(purchaseOrderRepository.findAllByOrderByCreatedAtDesc());
    }

    @PostMapping("/purchase-orders")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "Create purchase order (does NOT increase inventory until Goods Receipt)")
    public ApiResponse<PurchaseOrder> createPurchaseOrder(@Valid @RequestBody CreatePurchaseOrderRequest req) {
        return ApiResponse.ok("Purchase order created", procurementService.createPurchaseOrder(
                req.getMaterialId(), req.getSupplierSourceType(), req.getSupplierProfileId(),
                req.getExternalQuoteId(), req.getSupplierName(), req.getSupplierContact(),
                req.getOrderedQty(), req.getUnitPrice(), req.getDeliveryCharge(),
                req.getExpectedDate(), req.getNotes()
        ));
    }

    @PutMapping("/purchase-orders/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "Update an owned purchase order before any goods are received")
    public ApiResponse<PurchaseOrder> updatePurchaseOrder(
            @PathVariable String id,
            @Valid @RequestBody CreatePurchaseOrderRequest req
    ) {
        return ApiResponse.ok("Purchase order updated", procurementService.updatePurchaseOrder(
                id, req.getMaterialId(), req.getSupplierSourceType(), req.getSupplierProfileId(),
                req.getExternalQuoteId(), req.getSupplierName(), req.getSupplierContact(),
                req.getOrderedQty(), req.getUnitPrice(), req.getDeliveryCharge(),
                req.getExpectedDate(), req.getNotes()
        ));
    }

    @DeleteMapping("/purchase-orders/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "Delete an owned purchase order before any goods are received")
    public ApiResponse<Void> deletePurchaseOrder(@PathVariable String id) {
        procurementService.deletePurchaseOrder(id);
        return ApiResponse.ok("Purchase order deleted", null);
    }

    @PatchMapping("/purchase-orders/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN','SUPPLIER')")
    @Operation(summary = "Update purchase order fulfillment status")
    public ApiResponse<PurchaseOrder> updatePoStatus(@PathVariable String id, @RequestBody Map<String, String> body) {
        return ApiResponse.ok("Purchase order updated", procurementService.updatePoStatus(id, body.get("status")));
    }

    @GetMapping("/goods-receipts")
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "List goods receipts")
    public ApiResponse<List<GoodsReceipt>> listReceipts() {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        if (current.getRole() == Role.ARTISAN) {
            List<String> orderIds = purchaseOrderRepository.findByCreatedByUserIdOrderByCreatedAtDesc(current.getId())
                    .stream().map(PurchaseOrder::getId).toList();
            if (orderIds.isEmpty()) return ApiResponse.ok(List.of());
            return ApiResponse.ok(goodsReceiptRepository.findByPurchaseOrderIdInOrderByCreatedAtDesc(orderIds));
        }
        return ApiResponse.ok(goodsReceiptRepository.findAll());
    }

    @PostMapping("/goods-receipts")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "Confirm Goods Receipt — only acceptedQty increments usable inventory")
    public ApiResponse<GoodsReceipt> confirmGoodsReceipt(@Valid @RequestBody ConfirmGoodsReceiptRequest req) {
        return ApiResponse.ok("Goods receipt confirmed", procurementService.confirmGoodsReceipt(
                req.getPurchaseOrderId(), req.getReceivedQty(), req.getAcceptedQty(),
                req.getRejectedQty(), req.getActualUnitPrice(), req.getInvoiceRef(),
                req.getNotes(), req.getIdempotencyKey()
        ));
    }

    @GetMapping("/procurement/bulk-groups")
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "List cluster bulk procurement groups")
    public ApiResponse<List<BulkProcurementGroup>> listBulkGroups() {
        return ApiResponse.ok(bulkGroupRepository.findAllByOrderByCreatedAtDesc());
    }

    @PostMapping("/procurement/bulk-groups")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create collective bulk procurement group")
    public ApiResponse<BulkProcurementGroup> createBulkGroup(@Valid @RequestBody CreateBulkGroupRequest req) {
        return ApiResponse.ok("Bulk group created", procurementService.createBulkGroup(
                req.getTitle(), req.getMaterialId(), req.getIndividualUnitPrice(),
                req.getBulkUnitPrice(), req.getSelectedSupplierName(), req.getParticipants()
        ));
    }

    @Getter @Setter
    public static class SaveListingRequest {
        @NotBlank private String materialId;
        @NotNull @DecimalMin("0.01") private BigDecimal unitPrice;
        @DecimalMin("0.01") private BigDecimal bulkPrice;
        private double bulkMinQty = 20;
        @DecimalMin("0.0") private double availableQty;
        private String qualityGrade = "Grade A";
        @DecimalMin("0.0") private BigDecimal deliveryCharge = BigDecimal.ZERO;
        private int deliveryDays = 2;
        private String notes;
    }

    @Getter @Setter
    public static class CreateExternalQuoteRequest {
        @NotBlank(message = "Supplier name is required") private String supplierName;
        @NotBlank(message = "Contact number is required") private String contactNumber;
        @NotBlank(message = "Location is required") private String location;
        @NotBlank(message = "Material ID is required") private String materialId;
        @NotNull @DecimalMin("0.01") private BigDecimal unitPrice;
        @DecimalMin("0.0") private double availableQty;
        private String qualityGrade = "Grade A";
        @DecimalMin("0.0") private BigDecimal deliveryCharge = BigDecimal.ZERO;
        private LocalDate expectedDeliveryDate;
        private int deliveryDays = 1;
        private String notes;
    }

    @Getter @Setter
    public static class CreatePurchaseRequestRequest {
        private String productName;
        @Min(1) private int orderQty = 1;
        @NotEmpty @Valid private List<PurchaseRequest.MrpLine> lines;
    }

    @Getter @Setter
    public static class UpdatePurchaseRequestLineRequest {
        @DecimalMin("0.01") private double requiredQty;
    }

    @Getter @Setter
    public static class CreatePurchaseOrderRequest {
        @NotBlank private String materialId;
        private String supplierSourceType = "REGISTERED";
        private String supplierProfileId;
        private String externalQuoteId;
        private String supplierName;
        private String supplierContact;
        @DecimalMin("0.01") private double orderedQty;
        @NotNull @DecimalMin("0.01") private BigDecimal unitPrice;
        @DecimalMin("0.0") private BigDecimal deliveryCharge = BigDecimal.ZERO;
        private LocalDate expectedDate;
        private String notes;
    }

    @Getter @Setter
    public static class ConfirmGoodsReceiptRequest {
        @NotBlank private String purchaseOrderId;
        @DecimalMin("0.01") private double receivedQty;
        @DecimalMin("0.0") private double acceptedQty;
        @DecimalMin("0.0") private double rejectedQty;
        private BigDecimal actualUnitPrice;
        private String invoiceRef;
        private String notes;
        private String idempotencyKey;
    }

    @Getter @Setter
    public static class CreateBulkGroupRequest {
        @NotBlank private String title;
        @NotBlank private String materialId;
        @NotNull @DecimalMin("0.01") private BigDecimal individualUnitPrice;
        @NotNull @DecimalMin("0.01") private BigDecimal bulkUnitPrice;
        @NotBlank private String selectedSupplierName;
        private List<BulkProcurementGroup.BulkParticipant> participants;
    }
}

