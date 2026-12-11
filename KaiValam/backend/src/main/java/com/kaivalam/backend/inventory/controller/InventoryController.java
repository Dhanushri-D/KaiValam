package com.kaivalam.backend.inventory.controller;

import com.kaivalam.backend.common.constants.AppConstants;
import com.kaivalam.backend.common.response.ApiResponse;
import com.kaivalam.backend.common.response.PageResponse;
import com.kaivalam.backend.common.util.SecurityUtils;
import com.kaivalam.backend.inventory.model.InventoryItem;
import com.kaivalam.backend.inventory.model.InventoryTransaction;
import com.kaivalam.backend.inventory.model.Material;
import com.kaivalam.backend.inventory.repository.InventoryItemRepository;
import com.kaivalam.backend.inventory.repository.InventoryTransactionRepository;
import com.kaivalam.backend.inventory.repository.MaterialRepository;
import com.kaivalam.backend.inventory.service.InventoryService;
import com.kaivalam.backend.security.UserPrincipal;
import com.kaivalam.backend.user.model.Role;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping(AppConstants.API_V1)
@RequiredArgsConstructor
@Tag(name = "Inventory & Materials", description = "Raw materials, stock levels, and immutable stock movement ledger")
public class InventoryController {

    private final MaterialRepository materialRepository;
    private final InventoryItemRepository inventoryItemRepository;
    private final InventoryTransactionRepository transactionRepository;
    private final InventoryService inventoryService;

    @GetMapping("/materials")
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN','SUPPLIER')")
    @Operation(summary = "List active raw materials")
    public ApiResponse<List<Material>> listMaterials() {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        if (current.getRole() == Role.ARTISAN) {
            return ApiResponse.ok(materialRepository.findByCreatedByUserIdAndActiveTrue(current.getId()));
        }
        return ApiResponse.ok(materialRepository.findByActiveTrue());
    }

    @PostMapping("/materials")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "Create or update an owned raw material definition")
    public ApiResponse<Material> saveMaterial(@Valid @RequestBody SaveMaterialRequest req) {
        Material saved = inventoryService.createOrUpdateMaterial(
                req.getId(), req.getName(), req.getCategory(), req.getUnit(),
                req.getMinStockLevel(), req.getStorageLocation(), req.getAvgPurchasePrice(),
                req.getPreferredSupplierName(), req.getInitialStockQty()
        );
        return ApiResponse.ok("Material saved", saved);
    }

    @DeleteMapping("/materials/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "Archive a raw material")
    public ApiResponse<Void> deleteMaterial(@PathVariable String id) {
        inventoryService.deleteMaterial(id);
        return ApiResponse.ok("Material removed", null);
    }

    @GetMapping("/inventory")
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "List inventory stock items (available, reserved, usable)")
    public ApiResponse<List<InventoryItem>> listInventory() {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        if (current.getRole() == Role.ARTISAN) {
            List<String> materialIds = materialRepository.findByCreatedByUserIdAndActiveTrue(current.getId())
                    .stream().map(Material::getId).toList();
            return ApiResponse.ok(materialIds.isEmpty()
                    ? List.of()
                    : inventoryItemRepository.findByMaterialIdIn(materialIds));
        }
        return ApiResponse.ok(inventoryItemRepository.findAll());
    }

    @GetMapping("/inventory/low-stock")
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "List materials at or below reorder threshold")
    public ApiResponse<List<InventoryItem>> listLowStock() {
        return ApiResponse.ok(listInventory().getData().stream()
                .filter(item -> item.getUsableQty() <= item.getReorderLevel())
                .toList());
    }

    @PostMapping("/inventory/adjust")
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "Record stock adjustment or material issue/return for owned materials")
    public ApiResponse<InventoryItem> adjustStock(@Valid @RequestBody AdjustStockRequest req) {
        InventoryItem updated = inventoryService.adjustStock(
                req.getMaterialId(), req.getTxType(), req.getQuantity(),
                req.getReferenceCode(), req.getNote(), req.isAllowNegativeOverride(),
                req.getIdempotencyKey()
        );
        return ApiResponse.ok("Inventory updated", updated);
    }

    @GetMapping("/inventory-transactions")
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "List inventory movement transactions")
    public ApiResponse<PageResponse<InventoryTransaction>> listTransactions(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "40") int size
    ) {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        PageRequest request = PageRequest.of(Math.max(0, page), Math.min(100, size));
        if (current.getRole() == Role.ARTISAN) {
            List<String> materialIds = materialRepository.findByCreatedByUserIdAndActiveTrue(current.getId())
                    .stream().map(Material::getId).toList();
            if (materialIds.isEmpty()) return ApiResponse.ok(PageResponse.from(org.springframework.data.domain.Page.empty(request)));
            return ApiResponse.ok(PageResponse.from(
                    transactionRepository.findByMaterialIdInOrderByCreatedAtDesc(materialIds, request)
            ));
        }
        return ApiResponse.ok(PageResponse.from(
                transactionRepository.findAllByOrderByCreatedAtDesc(request)
        ));
    }

    @Getter
    @Setter
    public static class SaveMaterialRequest {
        private String id;
        @NotBlank(message = "Material name is required")
        private String name;
        @NotBlank(message = "Category is required")
        private String category;
        @NotBlank(message = "Unit is required")
        private String unit;
        @DecimalMin("0.0")
        private double minStockLevel = 5.0;
        private String storageLocation;
        @DecimalMin("0.0")
        private BigDecimal avgPurchasePrice = BigDecimal.ZERO;
        private String preferredSupplierName;
        @DecimalMin("0.0")
        private double initialStockQty = 0.0;
    }

    @Getter
    @Setter
    public static class AdjustStockRequest {
        @NotBlank(message = "Material ID is required")
        private String materialId;
        @NotBlank(message = "Transaction type is required")
        private String txType;
        @DecimalMin(value = "0.01", message = "Quantity must be positive")
        private double quantity;
        private String referenceCode;
        private String note;
        private boolean allowNegativeOverride = false;
        private String idempotencyKey;
    }
}

