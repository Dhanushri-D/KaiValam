package com.kaivalam.backend.product.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.index.TextIndexed;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;
import org.springframework.data.mongodb.core.mapping.FieldType;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "products")
@CompoundIndex(name = "idx_product_artisan_avail", def = "{'artisanProfileId': 1, 'isAvailable': 1}")
@CompoundIndex(name = "idx_product_cat_avail", def = "{'categoryName': 1, 'isAvailable': 1}")
public class Product {

    @Id
    private String id;

    @Indexed(unique = true)
    private String productCode;

    private String artisanProfileId;
    private String artisanCode;
    private String categoryId;

    @TextIndexed
    private String categoryName;

    @TextIndexed
    private String name;

    @TextIndexed
    private String description;

    @Field(targetType = FieldType.DECIMAL128)
    private BigDecimal price;

    @Builder.Default
    private int stockQty = 0;

    @Builder.Default
    private String fulfillmentType = "MADE_TO_ORDER";

    @Builder.Default
    private String prepTimeDays = "3-5 days";

    @Builder.Default
    private boolean customizable = false;

    @Builder.Default
    private List<String> variations = new ArrayList<>();

    @Builder.Default
    private List<BomLine> bom = new ArrayList<>();

    @Builder.Default
    private List<String> workflowStages = new ArrayList<>();

    private String imageUrl;

    @Builder.Default
    private boolean isAvailable = true;

    @Builder.Default
    private double rating = 4.8;

    @Builder.Default
    private int reviewsCount = 0;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class BomLine {
        private String materialId;
        private String materialCode;
        private String materialName;
        private String unit;
        private double qtyPerUnit;
    }
}

