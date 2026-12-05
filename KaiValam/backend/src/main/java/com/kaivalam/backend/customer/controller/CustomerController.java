package com.kaivalam.backend.customer.controller;

import com.kaivalam.backend.common.constants.AppConstants;
import com.kaivalam.backend.common.exception.ResourceNotFoundException;
import com.kaivalam.backend.common.response.ApiResponse;
import com.kaivalam.backend.common.util.CodeGenerator;
import com.kaivalam.backend.common.util.SecurityUtils;
import com.kaivalam.backend.customer.model.CustomerProfile;
import com.kaivalam.backend.customer.repository.CustomerProfileRepository;
import com.kaivalam.backend.security.UserPrincipal;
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
@RequestMapping(AppConstants.API_V1 + "/customers")
@RequiredArgsConstructor
@Tag(name = "Customers", description = "Customer profile and directory")
public class CustomerController {

    private final CustomerProfileRepository customerProfileRepository;

    @GetMapping("/me")
    @PreAuthorize("hasRole('CUSTOMER')")
    @Operation(summary = "Get current customer profile")
    public ApiResponse<CustomerProfile> getMe() {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        CustomerProfile profile = customerProfileRepository.findByUserId(current.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer profile not found."));
        return ApiResponse.ok(profile);
    }

    @PutMapping("/me")
    @PreAuthorize("hasRole('CUSTOMER')")
    @Operation(summary = "Update current customer profile")
    public ApiResponse<CustomerProfile> updateMe(@Valid @RequestBody UpdateCustomerRequest req) {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        CustomerProfile profile = customerProfileRepository.findByUserId(current.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer profile not found."));
        if (req.getFullName() != null) profile.setFullName(req.getFullName().trim());
        if (req.getDeliveryAddress() != null) profile.setDeliveryAddress(req.getDeliveryAddress().trim());
        if (req.getCity() != null) profile.setCity(req.getCity().trim());
        if (req.getDistrict() != null) profile.setDistrict(req.getDistrict().trim());
        if (req.getState() != null) profile.setState(req.getState().trim());
        if (req.getProfileImageUrl() != null) profile.setProfileImageUrl(req.getProfileImageUrl());
        return ApiResponse.ok("Customer profile updated", customerProfileRepository.save(profile));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "List all customers (Admin only)")
    public ApiResponse<List<CustomerProfile>> listAll() {
        return ApiResponse.ok(customerProfileRepository.findAll());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create offline/cluster customer record (Admin only)")
    public ApiResponse<CustomerProfile> createCustomer(@Valid @RequestBody CreateCustomerRequest req) {
        CustomerProfile profile = CustomerProfile.builder()
                .customerCode(CodeGenerator.nextCode("CUST"))
                .fullName(req.getFullName().trim())
                .email(CodeGenerator.normalizeEmail(req.getEmail()))
                .phone(CodeGenerator.normalizePhone(req.getPhone()))
                .deliveryAddress(req.getDeliveryAddress().trim())
                .city(req.getCity().trim())
                .district(req.getDistrict() != null ? req.getDistrict().trim() : req.getCity().trim())
                .state(req.getState() != null ? req.getState().trim() : "Tamil Nadu")
                .build();
        return ApiResponse.ok("Customer saved", customerProfileRepository.save(profile));
    }

    @Getter
    @Setter
    public static class UpdateCustomerRequest {
        private String fullName;
        private String deliveryAddress;
        private String city;
        private String district;
        private String state;
        private String profileImageUrl;
    }

    @Getter
    @Setter
    public static class CreateCustomerRequest {
        @NotBlank(message = "Full name is required")
        private String fullName;
        @NotBlank(message = "Email is required")
        private String email;
        @NotBlank(message = "Phone is required")
        private String phone;
        @NotBlank(message = "Delivery address is required")
        private String deliveryAddress;
        @NotBlank(message = "City is required")
        private String city;
        private String district;
        private String state;
    }
}

