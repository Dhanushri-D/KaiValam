package com.kaivalam.backend.marketplace.controller;

import com.kaivalam.backend.artisan.model.ArtisanProfile;
import com.kaivalam.backend.artisan.repository.ArtisanProfileRepository;
import com.kaivalam.backend.common.constants.AppConstants;
import com.kaivalam.backend.common.exception.BadRequestException;
import com.kaivalam.backend.common.exception.ForbiddenException;
import com.kaivalam.backend.common.exception.ResourceNotFoundException;
import com.kaivalam.backend.common.response.ApiResponse;
import com.kaivalam.backend.common.util.CodeGenerator;
import com.kaivalam.backend.common.util.SecurityUtils;
import com.kaivalam.backend.marketplace.model.CustomOrderRequest;
import com.kaivalam.backend.marketplace.repository.CustomOrderRequestRepository;
import com.kaivalam.backend.security.UserPrincipal;
import com.kaivalam.backend.user.model.Role;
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

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping(AppConstants.API_V1 + "/custom-requests")
@RequiredArgsConstructor
@Tag(name = "Custom Order Requests", description = "Made-to-order customer requests and artisan quotes")
public class CustomOrderController {

    private final CustomOrderRequestRepository customRequestRepository;
    private final ArtisanProfileRepository artisanProfileRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN','CUSTOMER')")
    @Operation(summary = "List custom order requests scoped to current role")
    public ApiResponse<List<CustomOrderRequest>> list() {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        if (current.getRole() == Role.CUSTOMER) {
            return ApiResponse.ok(customRequestRepository.findByCustomerUserIdOrderByCreatedAtDesc(current.getId()));
        }
        if (current.getRole() == Role.ARTISAN) {
            ArtisanProfile artisan = artisanProfileRepository.findByUserId(current.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Artisan profile not found."));
            return ApiResponse.ok(customRequestRepository.findByArtisanProfileIdOrderByCreatedAtDesc(artisan.getId()));
        }
        return ApiResponse.ok(customRequestRepository.findAll());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('CUSTOMER','ADMIN')")
    @Operation(summary = "Submit a made-to-order custom craft request")
    public ApiResponse<CustomOrderRequest> submit(@Valid @RequestBody SubmitCustomRequest req) {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        ArtisanProfile artisan = artisanProfileRepository.findById(req.getArtisanProfileId())
                .orElseThrow(() -> new ResourceNotFoundException("Artisan store not found."));

        CustomOrderRequest saved = customRequestRepository.save(CustomOrderRequest.builder()
                .requestCode(CodeGenerator.nextCode("REQ"))
                .customerUserId(current.getId())
                .customerName(current.getFullName())
                .customerContact(current.getPhone())
                .artisanProfileId(artisan.getId())
                .artisanNameSnapshot(artisan.getBusinessName())
                .productId(req.getProductId())
                .productName(req.getProductName().trim())
                .requirements(req.getRequirements().trim())
                .budgetHint(req.getBudgetHint())
                .referenceImageUrl(req.getReferenceImageUrl())
                .status("PENDING_QUOTE")
                .build());

        return ApiResponse.ok("Custom order request submitted", saved);
    }

    @PatchMapping("/{id}/respond")
    @PreAuthorize("hasAnyRole('ARTISAN','CUSTOMER','ADMIN')")
    @Operation(summary = "Quote (Artisan/Admin) or Accept/Reject quote (Customer)")
    public ApiResponse<CustomOrderRequest> respond(@PathVariable String id, @RequestBody RespondCustomRequest req) {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        CustomOrderRequest customReq = customRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Custom request not found."));

        if (current.getRole() == Role.ARTISAN) {
            ArtisanProfile artisan = artisanProfileRepository.findByUserId(current.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Artisan profile not found."));
            if (!artisan.getId().equals(customReq.getArtisanProfileId())) {
                throw new ForbiddenException("You can only quote requests directed to your craft store.");
            }
            if (req.getQuotedPrice() != null) customReq.setQuotedPrice(req.getQuotedPrice());
            if (req.getPrepTime() != null) customReq.setPrepTime(req.getPrepTime());
            if (req.getSellerNote() != null) customReq.setSellerNote(req.getSellerNote());
            customReq.setStatus("QUOTED");
        } else if (current.getRole() == Role.CUSTOMER) {
            if (!current.getId().equals(customReq.getCustomerUserId())) {
                throw new ForbiddenException("You can only respond to your own custom requests.");
            }
            if (!"ACCEPTED".equals(req.getStatus()) && !"REJECTED".equals(req.getStatus())) {
                throw new BadRequestException("Customers can only set status to ACCEPTED or REJECTED.");
            }
            customReq.setStatus(req.getStatus());
        } else if (req.getStatus() != null) {
            customReq.setStatus(req.getStatus());
        }

        return ApiResponse.ok("Custom request updated", customRequestRepository.save(customReq));
    }

    @Getter @Setter
    public static class SubmitCustomRequest {
        @NotBlank(message = "Artisan store is required") private String artisanProfileId;
        private String productId;
        @NotBlank(message = "Product concept is required") private String productName;
        @NotBlank(message = "Requirements are required") private String requirements;
        private String budgetHint;
        private String referenceImageUrl;
    }

    @Getter @Setter
    public static class RespondCustomRequest {
        private String status;
        private BigDecimal quotedPrice;
        private String prepTime;
        private String sellerNote;
    }
}

