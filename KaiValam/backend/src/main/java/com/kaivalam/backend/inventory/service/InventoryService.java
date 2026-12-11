package com.kaivalam.backend.inventory.service;

import com.kaivalam.backend.common.exception.BadRequestException;
import com.kaivalam.backend.common.exception.ConflictException;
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
import com.kaivalam.backend.security.UserPrincipal;
import com.kaivalam.backend.user.model.Role;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class InventoryService {

    private final MaterialRepository materialRepository;
    private final InventoryItemRepository inventoryItemRepository;
    private final InventoryTransactionRepository transactionRepository;
    private final NotificationService notificationService;

    public Material createOrUpdateMaterial(
            String id,
            String name,
            String category,
            String unit,
            double minStockLevel,
            String storageLocation,
            BigDecimal avgPurchasePrice,
            String preferredSupplierName,
            double initialStockQty
    ) {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        if (id == null || id.isBlank()) {
            String ownerId = current.getRole() == Role.ARTISAN ? current.getId() : null;
            if (materialRepository.findByNameIgnoreCaseAndCreatedByUserId(name.trim(), ownerId).isPresent()) {
                throw new ConflictException("Material with name '" + name + "' already exists.");
            }
            String code = CodeGenerator.nextCode("MAT");
            Material material = materialRepository.save(Material.builder()
                    .materialCode(code)
                    .name(name.trim())
                    .category(category.trim())
                    .unit(unit.trim())
                    .minStockLevel(Math.max(0, minStockLevel))
                    .storageLocation(storageLocation)
                    .avgPurchasePrice(avgPurchasePrice != null ? avgPurchasePrice : BigDecimal.ZERO)
                    .preferredSupplierName(preferredSupplierName)
                    .createdByUserId(current.getRole() == Role.ARTISAN ? current.getId() : null)
                    .active(true)
                    .build());

            InventoryItem item = inventoryItemRepository.save(InventoryItem.builder()
                    .materialId(material.getId())
                    .materialCode(material.getMaterialCode())
                    .materialName(material.getName())
                    .unit(material.getUnit())
                    .availableQty(Math.max(0, initialStockQty))
                    .reservedQty(0.0)
                    .reorderLevel(material.getMinStockLevel())
                    .storageLocation(storageLocation)
                    .lastPurchaseDate(initialStockQty > 0 ? LocalDate.now() : null)
                    .build());

            if (initialStockQty > 0) {
                transactionRepository.save(InventoryTransaction.builder()
                        .transactionCode(CodeGenerator.nextCode("TXN"))
                        .inventoryItemId(item.getId())
                        .materialId(material.getId())
                        .materialCode(material.getMaterialCode())
                        .materialName(material.getName())
                        .unit(material.getUnit())
                        .type("AUTHORIZED_ADJUSTMENT")
                        .quantityDelta(initialStockQty)
                        .reservedDelta(0.0)
                        .balanceAfter(item.getAvailableQty())
                        .referenceType("MANUAL")
                        .referenceCode("INITIAL")
                        .performedByUserId(current.getId())
                        .note("Initial stock opening balance")
                        .build());
            }
            return material;
        }

        Material existing = materialRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Material not found."));
        requireOwnerAccess(existing, current);
        existing.setName(name.trim());
        existing.setCategory(category.trim());
        existing.setUnit(unit.trim());
        existing.setMinStockLevel(Math.max(0, minStockLevel));
        existing.setStorageLocation(storageLocation);
        if (avgPurchasePrice != null) existing.setAvgPurchasePrice(avgPurchasePrice);
        if (preferredSupplierName != null) existing.setPreferredSupplierName(preferredSupplierName);
        Material saved = materialRepository.save(existing);

        inventoryItemRepository.findByMaterialId(saved.getId()).ifPresent(item -> {
            double requestedQty = Math.max(0, initialStockQty);
            if (requestedQty < item.getReservedQty()) {
                throw new BadRequestException("Available stock cannot be lower than reserved production stock.");
            }
            double delta = round2(requestedQty - item.getAvailableQty());
            if (delta != 0) {
                item.setAvailableQty(requestedQty);
                InventoryItem updatedItem = inventoryItemRepository.save(item);
                transactionRepository.save(InventoryTransaction.builder()
                        .transactionCode(CodeGenerator.nextCode("TXN"))
                        .inventoryItemId(updatedItem.getId())
                        .materialId(saved.getId())
                        .materialCode(saved.getMaterialCode())
                        .materialName(saved.getName())
                        .unit(saved.getUnit())
                        .type("AUTHORIZED_ADJUSTMENT")
                        .quantityDelta(delta)
                        .reservedDelta(0.0)
                        .balanceAfter(updatedItem.getAvailableQty())
                        .referenceType("MANUAL")
                        .referenceCode("MATERIAL_EDIT")
                        .performedByUserId(current.getId())
                        .note("Available stock changed while editing material")
                        .build());
            }
            item.setMaterialName(saved.getName());
            item.setUnit(saved.getUnit());
            item.setReorderLevel(saved.getMinStockLevel());
            item.setStorageLocation(saved.getStorageLocation());
            inventoryItemRepository.save(item);
        });

        return saved;
    }

    public void deleteMaterial(String materialId) {
        Material material = materialRepository.findById(materialId)
                .orElseThrow(() -> new ResourceNotFoundException("Material not found."));
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        requireOwnerAccess(material, current);
        material.setActive(false);
        materialRepository.save(material);
    }

    public InventoryItem adjustStock(
            String materialId,
            String txType,
            double quantity,
            String referenceCode,
            String note,
            boolean allowNegativeOverride,
            String idempotencyKey
    ) {
        if (quantity <= 0) {
            throw new BadRequestException("Quantity must be greater than zero.");
        }
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        Material material = materialRepository.findById(materialId)
                .orElseThrow(() -> new ResourceNotFoundException("Material not found."));
        requireOwnerAccess(material, current);
        if (idempotencyKey != null && !idempotencyKey.isBlank()) {
            var existingTx = transactionRepository.findByIdempotencyKey(idempotencyKey.trim());
            if (existingTx.isPresent()) {
                if (!materialId.equals(existingTx.get().getMaterialId())) {
                    throw new BadRequestException("The idempotency key was already used for another material.");
                }
                return inventoryItemRepository.findByMaterialId(materialId)
                        .orElseThrow(() -> new ResourceNotFoundException("Inventory item not found."));
            }
        }
        InventoryItem item = inventoryItemRepository.findByMaterialId(materialId)
                .orElseThrow(() -> new ResourceNotFoundException("Inventory item not found for material."));

        boolean isPositive = "STOCK_RECEIVED".equals(txType)
                || "MATERIAL_RETURNED".equals(txType)
                || "AUTHORIZED_ADJUSTMENT_ADD".equals(txType);

        double qtyDelta = isPositive ? quantity : -quantity;
        double reservedDelta = "ISSUED_TO_PRODUCTION".equals(txType)
                ? -Math.min(item.getReservedQty(), quantity)
                : 0.0;

        double nextAvailable = round2(item.getAvailableQty() + qtyDelta);
        double nextReserved = round2(item.getReservedQty() + reservedDelta);

        if (nextAvailable < 0 && !(allowNegativeOverride && current.getRole() == Role.ADMIN)) {
            throw new BadRequestException("Insufficient available stock. Negative inventory is prohibited.");
        }
        if (nextAvailable - nextReserved < 0 && !isPositive && !(allowNegativeOverride && current.getRole() == Role.ADMIN)) {
            throw new BadRequestException("Cannot reduce stock below reserved production quantity.");
        }

        item.setAvailableQty(nextAvailable);
        item.setReservedQty(Math.max(0.0, nextReserved));
        if (isPositive) {
            item.setLastPurchaseDate(LocalDate.now());
        }
        InventoryItem saved = inventoryItemRepository.save(item);

        transactionRepository.save(InventoryTransaction.builder()
                .transactionCode(CodeGenerator.nextCode("TXN"))
                .inventoryItemId(saved.getId())
                .materialId(saved.getMaterialId())
                .materialCode(saved.getMaterialCode())
                .materialName(saved.getMaterialName())
                .unit(saved.getUnit())
                .type(txType)
                .quantityDelta(qtyDelta)
                .reservedDelta(reservedDelta)
                .balanceAfter(saved.getAvailableQty())
                .referenceType("MANUAL")
                .referenceCode(referenceCode != null && !referenceCode.isBlank() ? referenceCode : "MANUAL")
                .performedByUserId(current.getId())
                .note(note)
                .idempotencyKey(idempotencyKey != null && !idempotencyKey.isBlank() ? idempotencyKey.trim() : null)
                .build());

        if (saved.getUsableQty() <= saved.getReorderLevel()) {
            notificationService.notifyRole("ADMIN",
                    "Low Stock Alert: " + saved.getMaterialName(),
                    "Usable stock is " + saved.getUsableQty() + " " + saved.getUnit() + " (reorder level: " + saved.getReorderLevel() + ").",
                    "/admin");
        }

        return saved;
    }

    public List<InventoryItem> listLowStock() {
        return inventoryItemRepository.findAll().stream()
                .filter(i -> i.getUsableQty() <= i.getReorderLevel())
                .toList();
    }

    private void requireOwnerAccess(Material material, UserPrincipal current) {
        if (current.getRole() == Role.ARTISAN
                && !current.getId().equals(material.getCreatedByUserId())) {
            throw new ForbiddenException("You can only manage materials in your own inventory.");
        }
    }

    private double round2(double v) {
        return Math.round(v * 100.0) / 100.0;
    }
}

