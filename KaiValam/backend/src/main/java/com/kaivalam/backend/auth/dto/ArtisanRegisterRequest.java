package com.kaivalam.backend.auth.dto;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class ArtisanRegisterRequest {

    @NotBlank(message = "Full name is required")
    @Size(min = 2, max = 100)
    private String fullName;

    @Size(max = 120)
    private String businessName;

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

    @NotBlank(message = "Address is required")
    @Size(min = 3, max = 250)
    private String address;

    @NotBlank(message = "Village is required")
    @Size(min = 2, max = 100)
    private String village;

    @NotBlank(message = "District is required")
    @Size(min = 2, max = 100)
    private String district;

    @NotBlank(message = "State is required")
    @Size(min = 2, max = 100)
    private String state;

    @NotBlank(message = "Artisan category is required")
    @Size(max = 100)
    private String category;

    @Size(max = 20)
    private List<String> skills;

    @Min(value = 0, message = "Experience years cannot be negative")
    @Max(value = 80, message = "Experience years cannot exceed 80")
    private Integer experienceYears = 1;

    @Size(max = 500)
    @Pattern(regexp = "^$|^(https?://|/images/|/api/v1/files/).*$", message = "Provide a valid image URL or uploaded image path")
    private String profileImageUrl;

    @Pattern(regexp = "^(en|ta)$", message = "Language must be 'en' or 'ta'")
    private String preferredLanguage;

    @Size(max = 120)
    private String clusterInfo;

    @Size(max = 500)
    private String description;
}

