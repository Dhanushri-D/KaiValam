package com.kaivalam.backend.config.seed;

import com.kaivalam.backend.artisan.model.ArtisanProfile;
import com.kaivalam.backend.category.model.ProductCategory;
import com.kaivalam.backend.category.repository.ProductCategoryRepository;
import com.kaivalam.backend.image.model.ImageEntityType;
import com.kaivalam.backend.image.service.ImageMetadataService;
import com.kaivalam.backend.inventory.model.Material;
import com.kaivalam.backend.product.model.Product;
import com.kaivalam.backend.product.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class DemoProductSeeder {

    private final ProductCategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final ImageMetadataService imageMetadataService;

    public Map<String, Product> seed(DemoUserSeeder.SeededUsersContext users, Map<String, Material> materials) {
        ArtisanProfile art1 = users.artisansByCode().get("ART-DEMO-001");
        ArtisanProfile art2 = users.artisansByCode().get("ART-DEMO-002");
        ArtisanProfile art3 = users.artisansByCode().get("ART-DEMO-003");

        ProductCategory catBangles = ensureCategory("Thread Bangles", "thread-bangles",
                "Kundan-studded and glossy mulberry silk thread bangles", "/images/craft-bangles-pottery.jpg", 1);
        ProductCategory catAari = ensureCategory("Aari and Embroidery", "aari-and-embroidery",
                "Bridal Aari, maggam, and zardozi hand embroidery", "/images/craft-aari-embroidery.jpg", 2);
        ProductCategory catCrochet = ensureCategory("Woollen and Crochet", "woollen-and-crochet",
                "Pastel crochet tote bags and hand-knitted woollen florals", "/images/craft-crochet-wool.jpg", 3);
        ProductCategory catPlates = ensureCategory("Decorative Plates", "decorative-plates",
                "Handmade Lippan mud-mirror and painted mandala wall plates", "/images/craft-plates-decor.jpg", 4);
        ProductCategory catBaskets = ensureCategory("Handmade Baskets", "handmade-baskets",
                "Eco-friendly handwoven Pollachi bamboo and cane baskets", "/images/craft-decor-baskets.jpg", 5);
        ProductCategory catPottery = ensureCategory("Pottery", "pottery",
                "Hand-painted terracotta pots, diyas, and earthen ware", "/images/craft-bangles-pottery.jpg", 6);
        ProductCategory catJewellery = ensureCategory("Handmade Jewellery", "handmade-jewellery",
                "Terracotta lotus necklaces, Kemp jhumkas, and artisan ornaments", "/images/craft-jewellery.jpg", 7);

        Material silkThread = materials.get("MAT-SEED-001");
        Material aariCloth = materials.get("MAT-SEED-002");
        Material kundanBeads = materials.get("MAT-SEED-003");
        Material woolYarn = materials.get("MAT-SEED-004");
        Material goldZari = materials.get("MAT-SEED-005");
        Material brassClasps = materials.get("MAT-SEED-006");
        Material giftBox = materials.get("MAT-SEED-007");

        Map<String, Product> products = new LinkedHashMap<>();

        products.put("PRD-SEED-001", ensureProduct(
                "PRD-SEED-001", art1, catBangles,
                "Royal Peacock Silk Thread Bangle Set (24 Pcs)",
                "Hand-wrapped glossy mulberry silk thread bangles accented with cut kundan stones and gold bead borders.",
                new BigDecimal("680.00"), 28, "READY_TO_SHIP", "2-3 days", true,
                List.of("Peacock Teal & Gold", "Crimson Bridal Red", "Emerald & Pearl"),
                List.of(
                        bom(silkThread, 0.5),
                        bom(kundanBeads, 0.3),
                        bom(giftBox, 1.0)
                ),
                List.of("Base Wrapping", "Kundan Setting", "Lacquer Finish", "Gift Packing"),
                "/images/craft-bangles-pottery.jpg", 4.9, 14
        ));

        products.put("PRD-SEED-002", ensureProduct(
                "PRD-SEED-002", art3, catAari,
                "Bridal Zardozi Aari Embroidery Blouse Piece",
                "Hand-worked maggam Aari bridal silk fabric featuring antique gold zari, pearl clusters, and sequin borders.",
                new BigDecimal("2450.00"), 12, "MADE_TO_ORDER", "5-7 days", true,
                List.of("Crimson Gold Bridal", "Temple Maroon", "Deep Emerald"),
                List.of(
                        bom(aariCloth, 1.2),
                        bom(goldZari, 0.6),
                        bom(kundanBeads, 0.5),
                        bom(giftBox, 1.0)
                ),
                List.of("Tracing Motif", "Maggam Frame Setup", "Zari & Bead Stitching", "Steam & Packing"),
                "/images/craft-aari-embroidery.jpg", 4.9, 19
        ));

        products.put("PRD-SEED-003", ensureProduct(
                "PRD-SEED-003", art3, catCrochet,
                "Sage & Ivory Daisy Crochet Market Tote Bag",
                "Hand-crocheted granny square tote crafted with soft merino-cotton blend yarn and reinforced shoulder straps.",
                new BigDecimal("1150.00"), 18, "READY_TO_SHIP", "3-4 days", true,
                List.of("Sage & Cream", "Dusty Rose & Ivory", "Buttercream Yellow"),
                List.of(
                        bom(woolYarn, 2.0),
                        bom(giftBox, 1.0)
                ),
                List.of("Motif Crocheting", "Panel Joining", "Strap Reinforcement", "Quality Check"),
                "/images/craft-crochet-wool.jpg", 4.8, 11
        ));

        products.put("PRD-SEED-004", ensureProduct(
                "PRD-SEED-004", art3, catCrochet,
                "Hand-Knitted Woollen Lavender & Sunflower Bouquet",
                "Everlasting hand-knitted wool flower bouquet bundled cleanly in kraft gift paper for housewarmings and festivals.",
                new BigDecimal("790.00"), 24, "READY_TO_SHIP", "2-3 days", false,
                List.of("Pastel Lavender Mix", "Warm Sunflower Trio"),
                List.of(
                        bom(woolYarn, 1.4),
                        bom(silkThread, 0.2),
                        bom(giftBox, 1.0)
                ),
                List.of("Petal Knitting", "Wire Stem Wrapping", "Bouquet Styling"),
                "/images/craft-crochet-wool.jpg", 4.9, 9
        ));

        products.put("PRD-SEED-005", ensureProduct(
                "PRD-SEED-005", art1, catPlates,
                "Mandala Lippan Mud & Mirror Decorative Wall Plate",
                "Hand-sculpted clay relief wall plate inlaid with geometric glass mirrors and earthen whitewash finish.",
                new BigDecimal("1320.00"), 15, "MADE_TO_ORDER", "4-5 days", true,
                List.of("12-inch Ivory Gold", "14-inch Terracotta Indigo"),
                List.of(
                        bom(kundanBeads, 0.4),
                        bom(giftBox, 1.0)
                ),
                List.of("Base Priming", "Clay Cone Work", "Mirror Inlay", "Protective Sealant"),
                "/images/craft-plates-decor.jpg", 4.8, 8
        ));

        products.put("PRD-SEED-006", ensureProduct(
                "PRD-SEED-006", art1, catJewellery,
                "Hand-Painted Terracotta Lotus Necklace & Jhumka Set",
                "Kiln-baked handmade terracotta choker set with Kemp accent beads, antique brass clasps, and matching earrings.",
                new BigDecimal("960.00"), 22, "READY_TO_SHIP", "2-4 days", true,
                List.of("Antique Bronze & Ruby", "Temple Turquoise & Gold"),
                List.of(
                        bom(brassClasps, 0.5),
                        bom(kundanBeads, 0.3),
                        bom(silkThread, 0.2),
                        bom(giftBox, 1.0)
                ),
                List.of("Clay Moulding", "Kiln Firing", "Hand Painting", "Bead & Clasp Assembly"),
                "/images/craft-jewellery.jpg", 4.9, 16
        ));

        products.put("PRD-SEED-007", ensureProduct(
                "PRD-SEED-007", art2, catBaskets,
                "Pollachi Handwoven Split Bamboo Utility Basket (Set of 2)",
                "Seasoned natural split bamboo storage baskets woven by village women collectives for dining and home organization.",
                new BigDecimal("880.00"), 30, "READY_TO_SHIP", "2-3 days", false,
                List.of("Natural Smoked Cane", "Warm Honey Finish"),
                List.of(
                        bom(giftBox, 1.0)
                ),
                List.of("Cane Splitting", "Base Weaving", "Rim Binding", "Sun Curing"),
                "/images/craft-decor-baskets.jpg", 4.7, 13
        ));

        products.put("PRD-SEED-008", ensureProduct(
                "PRD-SEED-008", art1, catPottery,
                "Hand-Painted Terracotta Kulhad & Festive Diya Set",
                "Artisan wheel-thrown terracotta planters and oil lamps hand-painted with weather-safe mineral pigments.",
                new BigDecimal("540.00"), 36, "READY_TO_SHIP", "2-3 days", false,
                List.of("Terracotta Red & White", "Mustard & Indigo"),
                List.of(
                        bom(giftBox, 1.0)
                ),
                List.of("Wheel Throwing", "Slow Drying", "Firing", "Mineral Painting"),
                "/images/craft-bangles-pottery.jpg", 4.8, 10
        ));

        return products;
    }

    private ProductCategory ensureCategory(String name, String slug, String desc, String imageUrl, int order) {
        ProductCategory cat = categoryRepository.findByNameIgnoreCase(name)
                .orElseGet(() -> categoryRepository.save(ProductCategory.builder()
                        .name(name)
                        .slug(slug)
                        .description(desc)
                        .imageUrl(imageUrl)
                        .displayOrder(order)
                        .active(true)
                        .build()));
        String fileName = imageUrl.substring(imageUrl.lastIndexOf('/') + 1);
        imageMetadataService.upsertSeedImage(
                ImageEntityType.CATEGORY,
                cat.getId(),
                imageUrl,
                fileName,
                name + " category showcase"
        );
        return cat;
    }

    private Product ensureProduct(
            String productCode,
            ArtisanProfile artisan,
            ProductCategory category,
            String name,
            String desc,
            BigDecimal price,
            int stockQty,
            String fulfillmentType,
            String prepTimeDays,
            boolean customizable,
            List<String> variations,
            List<Product.BomLine> bom,
            List<String> stages,
            String imageUrl,
            double rating,
            int reviewsCount
    ) {
        Product product = productRepository.findByProductCode(productCode)
                .orElseGet(() -> productRepository.save(Product.builder()
                        .productCode(productCode)
                        .artisanProfileId(artisan.getId())
                        .artisanCode(artisan.getArtisanCode())
                        .categoryId(category.getId())
                        .categoryName(category.getName())
                        .name(name)
                        .description(desc)
                        .price(price)
                        .stockQty(stockQty)
                        .fulfillmentType(fulfillmentType)
                        .prepTimeDays(prepTimeDays)
                        .customizable(customizable)
                        .variations(variations)
                        .bom(bom)
                        .workflowStages(stages)
                        .imageUrl(imageUrl)
                        .isAvailable(true)
                        .rating(rating)
                        .reviewsCount(reviewsCount)
                        .build()));

        String fileName = imageUrl.substring(imageUrl.lastIndexOf('/') + 1);
        imageMetadataService.upsertSeedImage(
                ImageEntityType.PRODUCT,
                product.getId(),
                imageUrl,
                fileName,
                name
        );
        return product;
    }

    private Product.BomLine bom(Material material, double qtyPerUnit) {
        return Product.BomLine.builder()
                .materialId(material.getId())
                .materialCode(material.getMaterialCode())
                .materialName(material.getName())
                .unit(material.getUnit())
                .qtyPerUnit(qtyPerUnit)
                .build();
    }
}
