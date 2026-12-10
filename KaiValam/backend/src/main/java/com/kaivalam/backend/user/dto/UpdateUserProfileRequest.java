package com.kaivalam.backend.user.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class UpdateUserProfileRequest {

    @Size(min = 2, max = 100)
    private String fullName;

    @Pattern(regexp = "^\\+?[0-9\\s\\-()]{8,20}$")
    private String phone;

    @Size(max = 500)
    @Pattern(regexp = "^$|^(https?://|/images/|/api/v1/files/).*$")
    private String profileImageUrl;

    @Size(max = 120)
    private String businessName;

    @Size(max = 100)
    private String category;

    @Size(max = 20)
    private List<String> skills;

    @Min(0)
    @Max(80)
    private Integer experienceYears;

    @Size(max = 120)
    private String clusterInfo;

    @Size(max = 250)
    private String address;

    @Size(max = 100)
    private String village;

    @Size(max = 100)
    private String district;

    @Size(max = 100)
    private String state;

    @Size(max = 500)
    private String description;

    @Size(max = 120)
    private String ownerName;

    @Size(max = 250)
    private String businessAddress;

    @Size(max = 100)
    private String villageOrCity;

    @Size(max = 20)
    private List<String> materialCategories;

    @Size(max = 600)
    private String businessDescription;

    @Size(min = 5, max = 250)
    private String deliveryAddress;

    @Size(max = 100)
    private String city;

    @Size(max = 500)
    @Pattern(regexp = "^$|^(https?://|/images/|/api/v1/files/).*$")
    private String logoUrl;
}
