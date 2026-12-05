package com.kaivalam.backend.config.seed;

import com.kaivalam.backend.inventory.model.InventoryItem;
import com.kaivalam.backend.inventory.model.InventoryTransaction;
import com.kaivalam.backend.inventory.model.Material;
import com.kaivalam.backend.inventory.repository.InventoryItemRepository;
import com.kaivalam.backend.inventory.repository.InventoryTransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class DemoInventorySeeder {

    private final InventoryItemRepository inventoryItemRepository;
    private final InventoryTransactionRepository transactionRepository;

    public void seed(DemoUserSeeder.SeededUsersContext users, Map<String, Material> materials) {
        seedItem(materials.get("MAT-SEED-001"), 48, 8, 12, users.adminUser().getId());
        seedItem(materials.get("MAT-SEED-002"), 34, 6, 15, users.adminUser().getId());
        seedItem(materials.get("MAT-SEED-003"), 55, 10, 18, users.adminUser().getId());
        seedItem(materials.get("MAT-SEED-004"), 62, 12, 20, users.adminUser().getId());
        seedItem(materials.get("MAT-SEED-005"), 14, 4, 10, users.adminUser().getId());
        seedItem(materials.get("MAT-SEED-006"), 40, 5, 15, users.adminUser().getId());
        seedItem(materials.get("MAT-SEED-007"), 120, 15, 25, users.adminUser().getId());
    }

    private void seedItem(
            Material mat,
            double availableQty,
            double reservedQty,
            double reorderLevel,
            String adminUserId
    ) {
        if (mat == null) return;

        InventoryItem item = inventoryItemRepository.findByMaterialId(mat.getId())
                .orElseGet(() -> inventoryItemRepository.save(InventoryItem.builder()
                        .materialId(mat.getId())
                        .materialCode(mat.getMaterialCode())
                        .materialName(mat.getName())
                        .unit(mat.getUnit())
                        .availableQty(availableQty)
                        .reservedQty(reservedQty)
                        .reorderLevel(reorderLevel)
                        .storageLocation(mat.getStorageLocation())
                        .lastPurchaseDate(LocalDate.now().minusDays(4))
                        .build()));

        String stockInKey = "seed-in-" + mat.getMaterialCode();
        if (transactionRepository.findByIdempotencyKey(stockInKey).isEmpty()) {
            transactionRepository.save(InventoryTransaction.builder()
                    .transactionCode("TX-" + mat.getMaterialCode())
                    .inventoryItemId(item.getId())
                    .materialId(mat.getId())
                    .materialCode(mat.getMaterialCode())
                    .materialName(mat.getName())
                    .unit(mat.getUnit())
                    .type("STOCK_IN")
                    .quantityDelta(availableQty)
                    .reservedDelta(reservedQty)
                    .balanceAfter(availableQty)
                    .referenceType("DEMO_OPENING_BALANCE")
                    .referenceCode("GRN-SEED-OPEN")
                    .performedByUserId(adminUserId)
                    .note("Initial verified cluster store stock for demo environment")
                    .idempotencyKey(stockInKey)
                    .build());
        }
    }
}
