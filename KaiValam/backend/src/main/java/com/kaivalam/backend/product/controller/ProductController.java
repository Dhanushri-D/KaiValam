package com.kaivalam.backend.product.controller;

import com.kaivalam.backend.artisan.model.ArtisanProfile;
import com.kaivalam.backend.artisan.repository.ArtisanProfileRepository;
import com.kaivalam.backend.common.constants.AppConstants;
import com.kaivalam.backend.common.exception.ForbiddenException;
import com.kaivalam.backend.common.exception.ResourceNotFoundException;
import com.kaivalam.backend.common.response.ApiResponse;
import com.kaivalam.backend.common.response.PageResponse;
import com.kaivalam.backend.common.util.CodeGenerator;
import com.kaivalam.backend.common.util.SecurityUtils;
import com.kaivalam.backend.product.model.Product;
import com.kaivalam.backend.product.repository.ProductRepository;
import com.kaivalam.backend.security.UserPrincipal;
import com.kaivalam.backend.user.model.Role;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping(AppConstants.API_V1 + "/products")
@RequiredArgsConstructor
@Tag(name = "Products", description = "Handmade product catalog and bill of materials")
public class ProductController {

    private final ProductRepository productRepository;
    private final ArtisanProfileRepository artisanProfileRepository;

    @GetMapping
    @Operation(summary = "Browse available handmade products with pagination and filters")
    public ApiResponse<PageResponse<Product>> listProducts(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "24") int size
    ) {
        PageRequest pageable = PageRequest.of(Math.max(0, page), Math.min(100, Math.max(1, size)),
                Sort.by(Sort.Direction.DESC, "createdAt"));

        if ((q == null || q.isBlank()) && (category == null || category.isBlank() || "All".equalsIgnoreCase(category))) {
            return ApiResponse.ok(PageResponse.from(productRepository.findByIsAvailableTrue(pageable)));
        }

        if ((q == null || q.isBlank()) && category != null && !category.isBlank()) {
            return ApiResponse.ok(PageResponse.from(
                    productRepository.findByCategoryNameIgnoreCaseAndIsAvailableTrue(category, pageable)));
        }

        String needle = q.trim().toLowerCase();
        List<Product> matched = productRepository.findAll().stream()
                .filter(Product::isAvailable)
                .filter(p -> category == null || category.isBlank() || "All".equalsIgnoreCase(category)
                        || (p.getCategoryName() != null && p.getCategoryName().equalsIgnoreCase(category)))
                .filter(p -> (p.getName() != null && p.getName().toLowerCase().contains(needle))
                        || (p.getDescription() != null && p.getDescription().toLowerCase().contains(needle))
                        || (p.getCategoryName() != null && p.getCategoryName().toLowerCase().contains(needle)))
                .toList();

        int start = Math.min(matched.size(), pageable.getPageNumber() * pageable.getPageSize());
        int end = Math.min(matched.size(), start + pageable.getPageSize());
        Page<Product> slice = new PageImpl<>(matched.subList(start, end), pageable, matched.size());
        return ApiResponse.ok(PageResponse.from(slice));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get product details by ID")
    public ApiResponse<Product> getById(@PathVariable String id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found."));
        return ApiResponse.ok(product);
    }

    @GetMapping("/mine")
    @PreAuthorize("hasRole('ARTISAN')")
    @Operation(summary = "List products belonging to the authenticated artisan")
    public ApiResponse<List<Product>> listMine() {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        ArtisanProfile artisan = artisanProfileRepository.findByUserId(current.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Artisan profile not found."));
        return ApiResponse.ok(productRepository.findByArtisanProfileId(artisan.getId()));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "Create handmade product listing")
    public ApiResponse<Product> create(@Valid @RequestBody SaveProductRequest req) {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        ArtisanProfile artisan;
        if (current.getRole() == Role.ARTISAN) {
            artisan = artisanProfileRepository.findByUserId(current.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Artisan profile not found."));
        } else {
            artisan = artisanProfileRepository.findById(req.getArtisanProfileId())
                    .orElseThrow(() -> new ResourceNotFoundException("Target artisan profile not found."));
        }

        Product product = Product.builder()
                .productCode(CodeGenerator.nextCode("PRD"))
                .artisanProfileId(artisan.getId())
                .artisanCode(artisan.getArtisanCode())
                .categoryName(req.getCategoryName().trim())
                .name(req.getName().trim())
                .description(req.getDescription().trim())
                .price(req.getPrice())
                .stockQty(req.getStockQty())
                .fulfillmentType(req.getFulfillmentType() != null ? req.getFulfillmentType() : "MADE_TO_ORDER")
                .prepTimeDays(req.getPrepTimeDays() != null ? req.getPrepTimeDays() : "3-5 days")
                .customizable(req.isCustomizable())
                .variations(req.getVariations() != null ? req.getVariations() : List.of("Standard"))
                .bom(req.getBom() != null ? req.getBom() : List.of())
                .workflowStages(req.getWorkflowStages() != null && !req.getWorkflowStages().isEmpty()
                        ? req.getWorkflowStages()
                        : List.of("Raw material preparation", "Crafting", "Finishing", "Quality inspection", "Packaging"))
                .imageUrl(req.getImageUrl())
                .isAvailable(req.isAvailable())
                .build();

        return ApiResponse.ok("Product created", productRepository.save(product));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "Update product listing (Admin or owning Artisan)")
    public ApiResponse<Product> update(@PathVariable String id, @Valid @RequestBody SaveProductRequest req) {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found."));

        if (current.getRole() == Role.ARTISAN) {
            ArtisanProfile artisan = artisanProfileRepository.findByUserId(current.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Artisan profile not found."));
            if (!artisan.getId().equals(product.getArtisanProfileId())) {
                throw new ForbiddenException("You can only modify your own products.");
            }
        }

        product.setName(req.getName().trim());
        product.setCategoryName(req.getCategoryName().trim());
        product.setDescription(req.getDescription().trim());
        product.setPrice(req.getPrice());
        product.setStockQty(req.getStockQty());
        if (req.getFulfillmentType() != null) product.setFulfillmentType(req.getFulfillmentType());
        if (req.getPrepTimeDays() != null) product.setPrepTimeDays(req.getPrepTimeDays());
        product.setCustomizable(req.isCustomizable());
        if (req.getVariations() != null) product.setVariations(req.getVariations());
        if (req.getBom() != null) product.setBom(req.getBom());
        if (req.getWorkflowStages() != null && !req.getWorkflowStages().isEmpty()) {
            product.setWorkflowStages(req.getWorkflowStages());
        }
        if (req.getImageUrl() != null) product.setImageUrl(req.getImageUrl());
        product.setAvailable(req.isAvailable());

        return ApiResponse.ok("Product updated", productRepository.save(product));
    }

    @Getter
    @Setter
    public static class SaveProductRequest {
        private String artisanProfileId;
        @NotBlank(message = "Product name is required")
        private String name;
        @NotBlank(message = "Category is required")
        private String categoryName;
        @NotBlank(message = "Description is required")
        private String description;
        @NotNull(message = "Price is required")
        @DecimalMin(value = "1.0", message = "Price must be positive")
        private BigDecimal price;
        @Min(value = 0, message = "Stock cannot be negative")
        private int stockQty = 0;
        private String fulfillmentType;
        private String prepTimeDays;
        private boolean customizable;
        private List<String> variations;
        private List<Product.BomLine> bom;
        private List<String> workflowStages;
        private String imageUrl;
        private boolean available = true;
    }
}

