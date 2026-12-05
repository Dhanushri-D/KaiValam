package com.kaivalam.backend.artisan.controller;

import com.kaivalam.backend.artisan.model.ArtisanProfile;
import com.kaivalam.backend.artisan.repository.ArtisanProfileRepository;
import com.kaivalam.backend.common.constants.AppConstants;
import com.kaivalam.backend.common.exception.ForbiddenException;
import com.kaivalam.backend.common.exception.ResourceNotFoundException;
import com.kaivalam.backend.common.response.ApiResponse;
import com.kaivalam.backend.common.util.CodeGenerator;
import com.kaivalam.backend.common.util.SecurityUtils;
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
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping(AppConstants.API_V1 + "/artisans")
@RequiredArgsConstructor
@Tag(name = "Artisans", description = "Artisan profiles, cluster directory, and digital storefronts")
public class ArtisanController {

    private final ArtisanProfileRepository artisanProfileRepository;

    @GetMapping("/public")
    @Operation(summary = "List verified published artisan storefronts (Public)")
    public ApiResponse<List<ArtisanProfile>> listPublic() {
        return ApiResponse.ok(artisanProfileRepository.findByIsPublishedTrueAndVerificationStatus("VERIFIED"));
    }

    @GetMapping("/public/{slug}")
    @Operation(summary = "Get public artisan storefront by slug")
    public ApiResponse<ArtisanProfile> getBySlug(@PathVariable String slug) {
        ArtisanProfile profile = artisanProfileRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Artisan storefront not found."));
        return ApiResponse.ok(profile);
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('ARTISAN')")
    @Operation(summary = "Get current artisan's profile")
    public ApiResponse<ArtisanProfile> getMyProfile() {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        ArtisanProfile profile = artisanProfileRepository.findByUserId(current.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Artisan profile not found for current user."));
        return ApiResponse.ok(profile);
    }

    @PutMapping("/me")
    @PreAuthorize("hasRole('ARTISAN')")
    @Operation(summary = "Update current artisan's profile and digital storefront")
    public ApiResponse<ArtisanProfile> updateMyProfile(@Valid @RequestBody UpdateArtisanStoreRequest req) {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        ArtisanProfile profile = artisanProfileRepository.findByUserId(current.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Artisan profile not found."));
        applyPatch(profile, req);
        return ApiResponse.ok("Artisan profile updated", artisanProfileRepository.save(profile));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "List all artisans in cluster (Admin only)")
    public ApiResponse<List<ArtisanProfile>> listAll() {
        return ApiResponse.ok(artisanProfileRepository.findAll());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Add artisan record (Admin only)")
    public ApiResponse<ArtisanProfile> createArtisan(@Valid @RequestBody CreateArtisanRequest req) {
        String baseSlug = CodeGenerator.slugify(req.getBusinessName());
        String slug = artisanProfileRepository.existsBySlug(baseSlug)
                ? baseSlug + "-" + CodeGenerator.nextCode("S").toLowerCase()
                : baseSlug;

        ArtisanProfile profile = ArtisanProfile.builder()
                .artisanCode(CodeGenerator.nextCode("ART"))
                .fullName(req.getFullName().trim())
                .businessName(req.getBusinessName().trim())
                .slug(slug)
                .storeUrl("kaivalam.in/store/" + slug)
                .category(req.getCategory().trim())
                .village(req.getVillage().trim())
                .district(req.getDistrict() != null ? req.getDistrict().trim() : req.getVillage().trim())
                .state(req.getState() != null ? req.getState().trim() : "Tamil Nadu")
                .groupName(req.getGroupName() != null ? req.getGroupName().trim() : "Tamil Nadu Craft Cluster")
                .paymentMethod(req.getPaymentMethod() != null ? req.getPaymentMethod() : "PIECE_RATE")
                .pieceRateDefault(req.getPieceRateDefault() != null ? req.getPieceRateDefault() : new BigDecimal("25.00"))
                .dailyWage(req.getDailyWage() != null ? req.getDailyWage() : new BigDecimal("400.00"))
                .description(req.getDescription())
                .skills(req.getSkills() != null ? req.getSkills() : List.of(req.getCategory().trim()))
                .verificationStatus("VERIFIED")
                .isPublished(true)
                .build();

        return ApiResponse.ok("Artisan created", artisanProfileRepository.save(profile));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "Update artisan profile (Admin or owning Artisan)")
    public ApiResponse<ArtisanProfile> updateArtisan(@PathVariable String id, @Valid @RequestBody UpdateArtisanStoreRequest req) {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        ArtisanProfile profile = artisanProfileRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Artisan not found."));

        if (current.getRole() != Role.ADMIN && !current.getId().equals(profile.getUserId())) {
            throw new ForbiddenException("You can only modify your own artisan profile.");
        }
        applyPatch(profile, req);
        if (current.getRole() == Role.ADMIN) {
            if (req.getPaymentMethod() != null) profile.setPaymentMethod(req.getPaymentMethod());
            if (req.getPieceRateDefault() != null) profile.setPieceRateDefault(req.getPieceRateDefault());
            if (req.getDailyWage() != null) profile.setDailyWage(req.getDailyWage());
            if (req.getActiveStatus() != null) profile.setActiveStatus(req.getActiveStatus());
        }
        return ApiResponse.ok("Artisan updated", artisanProfileRepository.save(profile));
    }

    private void applyPatch(ArtisanProfile profile, UpdateArtisanStoreRequest req) {
        if (req.getFullName() != null) profile.setFullName(req.getFullName().trim());
        if (req.getBusinessName() != null) profile.setBusinessName(req.getBusinessName().trim());
        if (req.getDescription() != null) profile.setDescription(req.getDescription().trim());
        if (req.getVillage() != null) profile.setVillage(req.getVillage().trim());
        if (req.getDistrict() != null) profile.setDistrict(req.getDistrict().trim());
        if (req.getState() != null) profile.setState(req.getState().trim());
        if (req.getProfileImageUrl() != null) profile.setProfileImageUrl(req.getProfileImageUrl());
        if (req.getLogoUrl() != null) profile.setLogoUrl(req.getLogoUrl());
        if (req.getCoverTheme() != null) profile.setCoverTheme(req.getCoverTheme());
        if (req.getSkills() != null) profile.setSkills(req.getSkills());
        if (req.getStoreCategories() != null) profile.setStoreCategories(req.getStoreCategories());
        if (req.getIsPublished() != null) profile.setPublished(req.getIsPublished());
    }

    @Getter
    @Setter
    public static class CreateArtisanRequest {
        @NotBlank(message = "Full name is required")
        private String fullName;
        @NotBlank(message = "Business name is required")
        private String businessName;
        @NotBlank(message = "Category is required")
        private String category;
        @NotBlank(message = "Village is required")
        private String village;
        private String district;
        private String state;
        private String groupName;
        private String paymentMethod;
        @DecimalMin("0.0")
        private BigDecimal pieceRateDefault;
        @DecimalMin("0.0")
        private BigDecimal dailyWage;
        private String description;
        private List<String> skills;
    }

    @Getter
    @Setter
    public static class UpdateArtisanStoreRequest {
        private String fullName;
        private String businessName;
        private String description;
        private String village;
        private String district;
        private String state;
        private String profileImageUrl;
        private String logoUrl;
        private String coverTheme;
        private List<String> skills;
        private List<String> storeCategories;
        private Boolean isPublished;
        private String paymentMethod;
        @DecimalMin("0.0")
        private BigDecimal pieceRateDefault;
        @DecimalMin("0.0")
        private BigDecimal dailyWage;
        private String activeStatus;
    }
}
