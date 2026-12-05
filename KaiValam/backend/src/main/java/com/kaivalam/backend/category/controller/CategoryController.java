package com.kaivalam.backend.category.controller;

import com.kaivalam.backend.category.model.ProductCategory;
import com.kaivalam.backend.category.repository.ProductCategoryRepository;
import com.kaivalam.backend.common.constants.AppConstants;
import com.kaivalam.backend.common.exception.ConflictException;
import com.kaivalam.backend.common.response.ApiResponse;
import com.kaivalam.backend.common.util.CodeGenerator;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping(AppConstants.API_V1 + "/categories")
@RequiredArgsConstructor
@Tag(name = "Categories", description = "Handmade product categories")
public class CategoryController {

    private final ProductCategoryRepository categoryRepository;

    @GetMapping
    @Operation(summary = "List active craft categories")
    public ApiResponse<List<ProductCategory>> listActive() {
        return ApiResponse.ok(categoryRepository.findByActiveTrueOrderByDisplayOrderAsc());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create craft category (Admin only)")
    public ApiResponse<ProductCategory> create(@Valid @RequestBody CreateCategoryRequest req) {
        if (categoryRepository.findByNameIgnoreCase(req.getName().trim()).isPresent()) {
            throw new ConflictException("Category already exists.");
        }
        String slug = CodeGenerator.slugify(req.getName());
        ProductCategory cat = ProductCategory.builder()
                .name(req.getName().trim())
                .slug(slug)
                .description(req.getDescription())
                .imageUrl(req.getImageUrl())
                .displayOrder(req.getDisplayOrder())
                .active(true)
                .build();
        return ApiResponse.ok("Category created", categoryRepository.save(cat));
    }

    @Getter
    @Setter
    public static class CreateCategoryRequest {
        @NotBlank(message = "Category name is required")
        private String name;
        private String description;
        private String imageUrl;
        private int displayOrder = 0;
    }
}

