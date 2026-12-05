package com.kaivalam.backend.review.controller;

import com.kaivalam.backend.artisan.repository.ArtisanProfileRepository;
import com.kaivalam.backend.common.constants.AppConstants;
import com.kaivalam.backend.common.exception.ResourceNotFoundException;
import com.kaivalam.backend.common.response.ApiResponse;
import com.kaivalam.backend.common.util.SecurityUtils;
import com.kaivalam.backend.product.model.Product;
import com.kaivalam.backend.product.repository.ProductRepository;
import com.kaivalam.backend.review.model.Review;
import com.kaivalam.backend.review.repository.ReviewRepository;
import com.kaivalam.backend.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping(AppConstants.API_V1 + "/reviews")
@RequiredArgsConstructor
@Tag(name = "Reviews", description = "Customer product and storefront reviews")
public class ReviewController {

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final ArtisanProfileRepository artisanProfileRepository;

    @GetMapping("/product/{productId}")
    @Operation(summary = "List reviews for a product (Public)")
    public ApiResponse<List<Review>> listByProduct(@PathVariable String productId) {
        return ApiResponse.ok(reviewRepository.findByProductIdOrderByCreatedAtDesc(productId));
    }

    @GetMapping("/artisan/{artisanProfileId}")
    @Operation(summary = "List reviews for an artisan storefront (Public)")
    public ApiResponse<List<Review>> listByArtisan(@PathVariable String artisanProfileId) {
        return ApiResponse.ok(reviewRepository.findByArtisanProfileIdOrderByCreatedAtDesc(artisanProfileId));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('CUSTOMER','ADMIN')")
    @Operation(summary = "Publish a product/storefront review")
    public ApiResponse<Review> create(@Valid @RequestBody CreateReviewRequest req) {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        Product product = req.getProductId() != null && !req.getProductId().isBlank()
                ? productRepository.findById(req.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found."))
                : null;

        String artisanId = req.getArtisanProfileId();
        if ((artisanId == null || artisanId.isBlank()) && product != null) {
            artisanId = product.getArtisanProfileId();
        }

        Review saved = reviewRepository.save(Review.builder()
                .productId(product != null ? product.getId() : null)
                .artisanProfileId(artisanId)
                .customerUserId(current.getId())
                .customerName(current.getFullName())
                .rating(req.getRating())
                .comment(req.getComment().trim())
                .reviewDate(LocalDate.now())
                .build());

        if (product != null) {
            List<Review> allForProduct = reviewRepository.findByProductIdOrderByCreatedAtDesc(product.getId());
            double avg = allForProduct.stream().mapToInt(Review::getRating).average().orElse(5.0);
            product.setRating(Math.round(avg * 10.0) / 10.0);
            product.setReviewsCount(allForProduct.size());
            productRepository.save(product);
        }

        if (artisanId != null && !artisanId.isBlank()) {
            artisanProfileRepository.findById(artisanId).ifPresent(art -> {
                List<Review> allForArt = reviewRepository.findByArtisanProfileIdOrderByCreatedAtDesc(art.getId());
                double avg = allForArt.stream().mapToInt(Review::getRating).average().orElse(5.0);
                art.setRating(Math.round(avg * 10.0) / 10.0);
                art.setReviewsCount(allForArt.size());
                artisanProfileRepository.save(art);
            });
        }

        return ApiResponse.ok("Review published", saved);
    }

    @Getter @Setter
    public static class CreateReviewRequest {
        private String productId;
        private String artisanProfileId;
        @Min(1) @Max(5) private int rating = 5;
        @NotBlank(message = "Comment is required") private String comment;
    }
}

