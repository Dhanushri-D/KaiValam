package com.kaivalam.backend.config.seed;

import com.kaivalam.backend.image.model.ImageEntityType;
import com.kaivalam.backend.image.service.ImageMetadataService;
import com.kaivalam.backend.inventory.model.Material;
import com.kaivalam.backend.inventory.repository.MaterialRepository;
import com.kaivalam.backend.procurement.model.ExternalSupplierQuote;
import com.kaivalam.backend.procurement.model.SupplierMaterialListing;
import com.kaivalam.backend.procurement.model.SupplierQuote;
import com.kaivalam.backend.procurement.repository.ExternalSupplierQuoteRepository;
import com.kaivalam.backend.procurement.repository.SupplierMaterialListingRepository;
import com.kaivalam.backend.procurement.repository.SupplierQuoteRepository;
import com.kaivalam.backend.supplier.model.SupplierProfile;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class DemoSupplierSeeder {

    private final MaterialRepository materialRepository;
    private final SupplierMaterialListingRepository listingRepository;
    private final SupplierQuoteRepository supplierQuoteRepository;
    private final ExternalSupplierQuoteRepository externalQuoteRepository;
    private final ImageMetadataService imageMetadataService;

    public Map<String, Material> seed(DemoUserSeeder.SeededUsersContext users) {
        SupplierProfile sup1 = users.suppliersByCode().get("SUP-DEMO-001");
        SupplierProfile sup2 = users.suppliersByCode().get("SUP-DEMO-002");

        Map<String, Material> materials = new LinkedHashMap<>();
        materials.put("MAT-SEED-001", ensureMaterial(
                "MAT-SEED-001", "Silk Embroidery Thread Cones", "Yarns & Threads", "cone", 12,
                "Rack A1 - Coimbatore Hub", new BigDecimal("65.00"), sup1.getBusinessName(),
                "/images/craft-materials.jpg"
        ));
        materials.put("MAT-SEED-002", ensureMaterial(
                "MAT-SEED-002", "Cotton Aari Fabric & Maggam Cloth", "Embroidery Supplies", "meter", 15,
                "Rack A2 - Coimbatore Hub", new BigDecimal("140.00"), sup2.getBusinessName(),
                "/images/craft-aari-embroidery.jpg"
        ));
        materials.put("MAT-SEED-003", ensureMaterial(
                "MAT-SEED-003", "Kundan Stones & Glass Seed Beads", "Embellishments & Beads", "pack", 18,
                "Bin B1 - Beads Vault", new BigDecimal("95.00"), sup2.getBusinessName(),
                "/images/craft-jewellery.jpg"
        ));
        materials.put("MAT-SEED-004", ensureMaterial(
                "MAT-SEED-004", "Soft Merino Woollen Yarn Skeins", "Yarns & Threads", "skein", 20,
                "Rack B2 - Crochet Bay", new BigDecimal("85.00"), sup1.getBusinessName(),
                "/images/craft-crochet-wool.jpg"
        ));
        materials.put("MAT-SEED-005", ensureMaterial(
                "MAT-SEED-005", "Golden Zari & Embroidery Material Kit", "Embroidery Supplies", "spool", 10,
                "Bin B3 - Aari Corner", new BigDecimal("180.00"), sup2.getBusinessName(),
                "/images/craft-aari-embroidery.jpg"
        ));
        materials.put("MAT-SEED-006", ensureMaterial(
                "MAT-SEED-006", "Brass Jewellery Clasps & Earring Hooks", "Embellishments & Beads", "pack", 15,
                "Bin C1 - Jewellery Locker", new BigDecimal("110.00"), sup2.getBusinessName(),
                "/images/craft-jewellery.jpg"
        ));
        materials.put("MAT-SEED-007", ensureMaterial(
                "MAT-SEED-007", "Eco Kraft Craft Packaging Boxes", "Packaging Materials", "box", 25,
                "Zone D1 - Dispatch Pack", new BigDecimal("28.00"), sup1.getBusinessName(),
                "/images/supplier-materials-store.jpg"
        ));

        // Registered supplier listings & quotes
        ensureListingAndQuote("LST-SEED-001", "QT-SEED-001", sup1, materials.get("MAT-SEED-001"),
                "65.00", "58.00", 20, 180, "Grade A+", "40.00", 2, "Glossy colorfast mulberry silk thread cones");
        ensureListingAndQuote("LST-SEED-002", "QT-SEED-002", sup1, materials.get("MAT-SEED-004"),
                "85.00", "76.00", 25, 220, "Grade A", "45.00", 2, "Pastel shade fast acrylic-merino blend yarn");
        ensureListingAndQuote("LST-SEED-003", "QT-SEED-003", sup1, materials.get("MAT-SEED-007"),
                "28.00", "22.00", 50, 500, "Grade A", "60.00", 1, "3-ply recyclable flute craft shipping box");

        ensureListingAndQuote("LST-SEED-004", "QT-SEED-004", sup2, materials.get("MAT-SEED-002"),
                "140.00", "125.00", 20, 140, "Grade A+", "55.00", 2, "Pure woven tussar-cotton blend bridal cloth");
        ensureListingAndQuote("LST-SEED-005", "QT-SEED-005", sup2, materials.get("MAT-SEED-003"),
                "95.00", "82.00", 15, 240, "Grade A+", "35.00", 2, "Cut glass kundan stones and Czech seed beads");
        ensureListingAndQuote("LST-SEED-006", "QT-SEED-006", sup2, materials.get("MAT-SEED-005"),
                "180.00", "162.00", 10, 95, "Grade A+", "30.00", 3, "Tarnish-resistant antique gold zari spool");
        ensureListingAndQuote("LST-SEED-007", "QT-SEED-007", sup2, materials.get("MAT-SEED-006"),
                "110.00", "96.00", 15, 160, "Grade A", "30.00", 2, "Nickel-free oxidized brass clasps and jhumka hooks");

        // External (unregistered local market) supplier quotes for side-by-side price comparison
        ensureExternalQuote("EXT-SEED-001", "Raja Gandhi Market Silk Stall", "+919443112201", "Town Hall, Coimbatore",
                materials.get("MAT-SEED-001"), "69.00", 90, "Grade A", "0.00", 1, users.adminUser().getId(),
                "Cash local pickup available same day");
        ensureExternalQuote("EXT-SEED-002", "Pollachi Shandy Wool & Craft Stall", "+919443112202", "Pollachi Market",
                materials.get("MAT-SEED-004"), "92.00", 60, "Grade B+", "30.00", 1, users.adminUser().getId(),
                "Smaller batch availability for urgent crochet top-ups");
        ensureExternalQuote("EXT-SEED-003", "Erode Wholesale Packaging Depot", "+919443112203", "Erode",
                materials.get("MAT-SEED-007"), "26.50", 300, "Grade A", "95.00", 3, users.adminUser().getId(),
                "Lowest unit price but higher freight for small runs");
        ensureExternalQuote("EXT-SEED-004", "Thanjavur Clay Market", "+919443112204", "Thanjavur",
                materials.get("MAT-SEED-006"), "118.00", 75, "Grade A", "45.00", 2, users.adminUser().getId(),
                "Small-lot brass findings with local pickup available");
        ensureExternalQuote("EXT-SEED-005", "Salem Fibre Wholesale", "+919443112205", "Salem",
                materials.get("MAT-SEED-004"), "82.00", 140, "Grade A", "55.00", 2, users.adminUser().getId(),
                "Natural-tone yarn skeins suitable for crochet and woven trim");

        return materials;
    }

    private Material ensureMaterial(
            String code,
            String name,
            String category,
            String unit,
            double minStock,
            String location,
            BigDecimal avgPrice,
            String preferredSupplier,
            String imageUrl
    ) {
        Material mat = materialRepository.findByMaterialCode(code)
                .orElseGet(() -> materialRepository.save(Material.builder()
                        .materialCode(code)
                        .name(name)
                        .category(category)
                        .unit(unit)
                        .minStockLevel(minStock)
                        .storageLocation(location)
                        .avgPurchasePrice(avgPrice)
                        .preferredSupplierName(preferredSupplier)
                        .imageUrl(imageUrl)
                        .active(true)
                        .build()));
        String fileName = imageUrl.substring(imageUrl.lastIndexOf('/') + 1);
        imageMetadataService.upsertSeedImage(
                ImageEntityType.MATERIAL,
                mat.getId(),
                imageUrl,
                fileName,
                name + " (" + category + ")"
        );
        return mat;
    }

    private void ensureListingAndQuote(
            String listingCode,
            String quoteCode,
            SupplierProfile supplier,
            Material material,
            String unitPrice,
            String bulkPrice,
            double bulkMinQty,
            double availableQty,
            String grade,
            String deliveryCharge,
            int deliveryDays,
            String notes
    ) {
        if (listingRepository.findBySupplierProfileIdAndMaterialId(supplier.getId(), material.getId()).isEmpty()) {
            listingRepository.save(SupplierMaterialListing.builder()
                    .listingCode(listingCode)
                    .supplierProfileId(supplier.getId())
                    .supplierNameSnapshot(supplier.getBusinessName())
                    .supplierLocationSnapshot(supplier.getDistrict())
                    .materialId(material.getId())
                    .materialCode(material.getMaterialCode())
                    .materialName(material.getName())
                    .unit(material.getUnit())
                    .unitPrice(new BigDecimal(unitPrice))
                    .bulkPrice(new BigDecimal(bulkPrice))
                    .bulkMinQty(bulkMinQty)
                    .availableQty(availableQty)
                    .minOrderQty(5)
                    .qualityGrade(grade)
                    .deliveryCharge(new BigDecimal(deliveryCharge))
                    .deliveryDays(deliveryDays)
                    .notes(notes)
                    .active(true)
                    .build());
        }

        boolean quoteExists = supplierQuoteRepository.findByMaterialId(material.getId()).stream()
                .anyMatch(q -> quoteCode.equals(q.getQuoteCode()));
        if (!quoteExists) {
            supplierQuoteRepository.save(SupplierQuote.builder()
                    .quoteCode(quoteCode)
                    .supplierProfileId(supplier.getId())
                    .supplierName(supplier.getBusinessName())
                    .location(supplier.getDistrict())
                    .materialId(material.getId())
                    .materialName(material.getName())
                    .unit(material.getUnit())
                    .unitPrice(new BigDecimal(unitPrice))
                    .bulkPrice(new BigDecimal(bulkPrice))
                    .bulkMinQty(bulkMinQty)
                    .availableQty(availableQty)
                    .qualityGrade(grade)
                    .deliveryCharge(new BigDecimal(deliveryCharge))
                    .deliveryDays(deliveryDays)
                    .reliabilityScore(supplier.getReliabilityScore())
                    .validUntil(LocalDate.now().plusDays(45))
                    .notes(notes)
                    .build());
        }
    }

    private void ensureExternalQuote(
            String quoteCode,
            String supplierName,
            String contact,
            String location,
            Material material,
            String unitPrice,
            double availableQty,
            String grade,
            String deliveryCharge,
            int deliveryDays,
            String adminUserId,
            String notes
    ) {
        boolean exists = externalQuoteRepository.findByMaterialId(material.getId()).stream()
                .anyMatch(q -> quoteCode.equals(q.getQuoteCode()));
        if (!exists) {
            externalQuoteRepository.save(ExternalSupplierQuote.builder()
                    .quoteCode(quoteCode)
                    .supplierName(supplierName)
                    .contactNumber(contact)
                    .location(location)
                    .materialId(material.getId())
                    .materialName(material.getName())
                    .unit(material.getUnit())
                    .unitPrice(new BigDecimal(unitPrice))
                    .availableQty(availableQty)
                    .qualityGrade(grade)
                    .deliveryCharge(new BigDecimal(deliveryCharge))
                    .expectedDeliveryDate(LocalDate.now().plusDays(deliveryDays))
                    .deliveryDays(deliveryDays)
                    .notes(notes)
                    .enteredByUserId(adminUserId)
                    .build());
        }
    }
}
