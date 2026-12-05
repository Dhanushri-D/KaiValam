package com.kaivalam.backend.supplier.controller;

import com.kaivalam.backend.common.constants.AppConstants;
import com.kaivalam.backend.common.exception.ResourceNotFoundException;
import com.kaivalam.backend.common.response.ApiResponse;
import com.kaivalam.backend.common.util.SecurityUtils;
import com.kaivalam.backend.security.UserPrincipal;
import com.kaivalam.backend.supplier.model.SupplierProfile;
import com.kaivalam.backend.supplier.repository.SupplierProfileRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping(AppConstants.API_V1 + "/suppliers")
@RequiredArgsConstructor
@Tag(name = "Suppliers", description = "Registered supplier profiles")
public class SupplierController {

    private final SupplierProfileRepository supplierProfileRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "List active registered suppliers")
    public ApiResponse<List<SupplierProfile>> listActive() {
        return ApiResponse.ok(supplierProfileRepository.findByActiveTrue());
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('SUPPLIER')")
    @Operation(summary = "Get current supplier profile")
    public ApiResponse<SupplierProfile> getMe() {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        SupplierProfile profile = supplierProfileRepository.findByUserId(current.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Supplier profile not found."));
        return ApiResponse.ok(profile);
    }

    @PutMapping("/me")
    @PreAuthorize("hasRole('SUPPLIER')")
    @Operation(summary = "Update current supplier profile")
    public ApiResponse<SupplierProfile> updateMe(@Valid @RequestBody UpdateSupplierRequest req) {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        SupplierProfile profile = supplierProfileRepository.findByUserId(current.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Supplier profile not found."));

        if (req.getBusinessName() != null) profile.setBusinessName(req.getBusinessName().trim());
        if (req.getOwnerName() != null) profile.setOwnerName(req.getOwnerName().trim());
        if (req.getAddress() != null) profile.setAddress(req.getAddress().trim());
        if (req.getVillageOrCity() != null) profile.setVillageOrCity(req.getVillageOrCity().trim());
        if (req.getDistrict() != null) profile.setDistrict(req.getDistrict().trim());
        if (req.getState() != null) profile.setState(req.getState().trim());
        if (req.getBusinessDescription() != null) profile.setBusinessDescription(req.getBusinessDescription().trim());
        if (req.getReturnPolicy() != null) profile.setReturnPolicy(req.getReturnPolicy().trim());
        if (req.getLogoUrl() != null) profile.setLogoUrl(req.getLogoUrl());
        if (req.getMaterialCategories() != null) profile.setMaterialCategories(req.getMaterialCategories());

        return ApiResponse.ok("Supplier profile updated", supplierProfileRepository.save(profile));
    }

    @Getter
    @Setter
    public static class UpdateSupplierRequest {
        private String businessName;
        private String ownerName;
        private String address;
        private String villageOrCity;
        private String district;
        private String state;
        private String businessDescription;
        private String returnPolicy;
        private String logoUrl;
        private List<String> materialCategories;
    }
}

