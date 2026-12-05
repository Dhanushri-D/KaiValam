package com.kaivalam.backend.auth.dto;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CustomerRegisterRequest {

    @NotBlank(message = "Full name is required")
    @Size(min = 2, max = 100)
    private String fullName;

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

    @NotBlank(message = "Delivery address is required")
    @Size(min = 5, max = 250)
    private String deliveryAddress;

    @NotBlank(message = "City is required")
    @Size(min = 2, max = 100)
    private String city;

    @NotBlank(message = "District is required")
    @Size(min = 2, max = 100)
    private String district;

    @NotBlank(message = "State is required")
    @Size(min = 2, max = 100)
    private String state;

    @Size(max = 500)
    @Pattern(regexp = "^$|^(https?://|/images/|/api/v1/files/).*$", message = "Provide a valid image URL or uploaded image path")
    private String profileImageUrl;

    @Pattern(regexp = "^(en|ta)$", message = "Language must be 'en' or 'ta'")
    private String preferredLanguage;
}

