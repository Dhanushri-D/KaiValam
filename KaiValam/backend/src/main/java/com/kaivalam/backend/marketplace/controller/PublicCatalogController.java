package com.kaivalam.backend.marketplace.controller;

import com.kaivalam.backend.artisan.repository.ArtisanProfileRepository;
import com.kaivalam.backend.category.repository.ProductCategoryRepository;
import com.kaivalam.backend.common.constants.AppConstants;
import com.kaivalam.backend.common.response.ApiResponse;
import com.kaivalam.backend.order.repository.OrderRepository;
import com.kaivalam.backend.product.model.Product;
import com.kaivalam.backend.product.repository.ProductRepository;
import com.kaivalam.backend.supplier.repository.SupplierProfileRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping(AppConstants.API_V1 + "/public")
@RequiredArgsConstructor
@Tag(name = "Public Catalog", description = "Public landing page live statistics and marketplace preview")
public class PublicCatalogController {

    private final ArtisanProfileRepository artisanProfileRepository;
    private final SupplierProfileRepository supplierProfileRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final ProductCategoryRepository categoryRepository;

    @GetMapping("/overview")
    @Operation(summary = "Get real-time platform statistics and featured handmade products for landing page")
    public ApiResponse<Map<String, Object>> overview() {
        List<Product> featured = productRepository.findByIsAvailableTrue(
                PageRequest.of(0, 6, Sort.by(Sort.Direction.DESC, "createdAt"))
        ).getContent();

        Map<String, Object> stats = Map.of(
                "artisansCount", artisanProfileRepository.count(),
                "suppliersCount", supplierProfileRepository.count(),
                "productsCount", productRepository.countByIsAvailableTrue(),
                "ordersCount", orderRepository.count()
        );

        return ApiResponse.ok(Map.of(
                "stats", stats,
                "featuredProducts", featured,
                "categories", categoryRepository.findByActiveTrueOrderByDisplayOrderAsc()
        ));
    }
}

