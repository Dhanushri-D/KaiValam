package com.kaivalam.backend.auth.dto;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class SupplierRegisterRequest {

    @NotBlank(message = "Business name is required")
    @Size(min = 2, max = 120)
    private String businessName;

    @NotBlank(message = "Owner name is required")
    @Size(min = 2, max = 100)
    private String ownerName;

    @NotBlank(message = "Email is required")
    @Email(message = "Valid email address is required")
    private String email;

    @NotBlank(message = "Phone number is required")
    @Pattern(regexp = "^\\+?[0-9\\s\\-()]{8,20}$", message = "Valid phone number is required")
    private String phone;

    @NotBlank(message = "Password is required")
    @Pattern(
            regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^a-zA-Z0-9\\s]).{8,72}$",
            message = "Password must be 8-72 characters with uppercase, lowercase, a number, and a special character"
    )
    private String password;

    @NotBlank(message = "Password confirmation is required")
    private String confirmPassword;

    @NotBlank(message = "Business address is required")
    @Size(min = 3, max = 250)
    private String businessAddress;

    @NotBlank(message = "Village or city is required")
    @Size(min = 2, max = 100)
    private String villageOrCity;

    @NotBlank(message = "District is required")
    @Size(min = 2, max = 100)
    private String district;

    @NotBlank(message = "State is required")
    @Size(min = 2, max = 100)
    private String state;

    @NotEmpty(message = "Select at least one material category")
    private List<String> materialCategories;

    @NotBlank(message = "Business description is required")
    @Size(min = 10, max = 600)
    private String businessDescription;

    @Size(max = 500)
    @Pattern(regexp = "^$|^(https?://|/images/|/api/v1/files/).*$", message = "Provide a valid image URL or uploaded image path")
    private String logoUrl;

    @Pattern(regexp = "^(en|ta)$", message = "Language must be 'en' or 'ta'")
    private String preferredLanguage;
}

