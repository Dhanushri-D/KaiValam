package com.kaivalam.backend.user.service;

import com.kaivalam.backend.artisan.model.ArtisanProfile;
import com.kaivalam.backend.artisan.repository.ArtisanProfileRepository;
import com.kaivalam.backend.audit.service.AuditService;
import com.kaivalam.backend.auth.repository.RefreshTokenRepository;
import com.kaivalam.backend.common.exception.BadRequestException;
import com.kaivalam.backend.common.exception.ConflictException;
import com.kaivalam.backend.common.exception.ResourceNotFoundException;
import com.kaivalam.backend.common.response.PageResponse;
import com.kaivalam.backend.common.util.SecurityUtils;
import com.kaivalam.backend.customer.model.CustomerProfile;
import com.kaivalam.backend.customer.repository.CustomerProfileRepository;
import com.kaivalam.backend.security.UserPrincipal;
import com.kaivalam.backend.supplier.model.SupplierProfile;
import com.kaivalam.backend.supplier.repository.SupplierProfileRepository;
import com.kaivalam.backend.user.dto.UpdateUserProfileRequest;
import com.kaivalam.backend.user.dto.UserSummaryDto;
import com.kaivalam.backend.user.model.AccountStatus;
import com.kaivalam.backend.user.model.Role;
import com.kaivalam.backend.user.model.User;
import com.kaivalam.backend.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final AuditService auditService;
    private final ArtisanProfileRepository artisanProfileRepository;
    private final SupplierProfileRepository supplierProfileRepository;
    private final CustomerProfileRepository customerProfileRepository;

    public UserSummaryDto getCurrentUserProfile() {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        User user = userRepository.findById(current.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User account not found"));
        return UserSummaryDto.from(user);
    }

    public UserSummaryDto updateCurrentUserProfile(UpdateUserProfileRequest request) {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        User user = userRepository.findById(current.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User account not found"));

        if (request.getPhone() != null && !request.getPhone().isBlank()) {
            String phone = request.getPhone().trim();
            if (!phone.equals(user.getPhone()) && userRepository.existsByPhone(phone)) {
                throw new ConflictException("This phone number is already associated with another account.");
            }
            user.setPhone(phone);
        }
        if (request.getFullName() != null && !request.getFullName().isBlank()) {
            user.setFullName(request.getFullName().trim());
        }
        if (request.getProfileImageUrl() != null) {
            user.setProfileImageUrl(request.getProfileImageUrl().trim());
        }

        switch (user.getRole()) {
            case ARTISAN -> updateArtisanProfile(user, request);
            case SUPPLIER -> updateSupplierProfile(user, request);
            case CUSTOMER -> updateCustomerProfile(user, request);
            case ADMIN -> { }
        }

        return UserSummaryDto.from(userRepository.save(user));
    }

    private void updateArtisanProfile(User user, UpdateUserProfileRequest request) {
        ArtisanProfile profile = artisanProfileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Artisan profile not found."));
        if (request.getFullName() != null) profile.setFullName(user.getFullName());
        if (request.getBusinessName() != null) profile.setBusinessName(request.getBusinessName().trim());
        if (request.getCategory() != null) {
            profile.setCategory(request.getCategory().trim());
            profile.setStoreCategories(java.util.List.of(request.getCategory().trim()));
        }
        if (request.getSkills() != null) profile.setSkills(request.getSkills());
        if (request.getExperienceYears() != null) profile.setExperienceYears(request.getExperienceYears());
        if (request.getClusterInfo() != null) profile.setGroupName(request.getClusterInfo().trim());
        if (request.getAddress() != null) profile.setAddress(request.getAddress().trim());
        if (request.getVillage() != null) profile.setVillage(request.getVillage().trim());
        if (request.getDistrict() != null) profile.setDistrict(request.getDistrict().trim());
        if (request.getState() != null) profile.setState(request.getState().trim());
        if (request.getDescription() != null) profile.setDescription(request.getDescription().trim());
        if (request.getProfileImageUrl() != null) {
            profile.setProfileImageUrl(request.getProfileImageUrl().trim());
            profile.setLogoUrl(request.getProfileImageUrl().trim());
        }
        artisanProfileRepository.save(profile);
    }

    private void updateSupplierProfile(User user, UpdateUserProfileRequest request) {
        SupplierProfile profile = supplierProfileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Supplier profile not found."));
        if (request.getBusinessName() != null) profile.setBusinessName(request.getBusinessName().trim());
        if (request.getOwnerName() != null) profile.setOwnerName(request.getOwnerName().trim());
        if (request.getBusinessAddress() != null) profile.setAddress(request.getBusinessAddress().trim());
        if (request.getVillageOrCity() != null) profile.setVillageOrCity(request.getVillageOrCity().trim());
        if (request.getDistrict() != null) profile.setDistrict(request.getDistrict().trim());
        if (request.getState() != null) profile.setState(request.getState().trim());
        if (request.getMaterialCategories() != null) profile.setMaterialCategories(request.getMaterialCategories());
        if (request.getBusinessDescription() != null) profile.setBusinessDescription(request.getBusinessDescription().trim());
        if (request.getLogoUrl() != null) profile.setLogoUrl(request.getLogoUrl().trim());
        if (request.getFullName() != null) profile.setOwnerName(user.getFullName());
        if (request.getPhone() != null) profile.setPhone(user.getPhone());
        profile.setEmail(user.getEmail());
        supplierProfileRepository.save(profile);
    }

    private void updateCustomerProfile(User user, UpdateUserProfileRequest request) {
        CustomerProfile profile = customerProfileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer profile not found."));
        if (request.getFullName() != null) profile.setFullName(user.getFullName());
        if (request.getDeliveryAddress() != null) profile.setDeliveryAddress(request.getDeliveryAddress().trim());
        if (request.getCity() != null) profile.setCity(request.getCity().trim());
        if (request.getDistrict() != null) profile.setDistrict(request.getDistrict().trim());
        if (request.getState() != null) profile.setState(request.getState().trim());
        if (request.getProfileImageUrl() != null) profile.setProfileImageUrl(request.getProfileImageUrl().trim());
        if (request.getPhone() != null) profile.setPhone(user.getPhone());
        profile.setEmail(user.getEmail());
        customerProfileRepository.save(profile);
    }

    public UserSummaryDto updatePreferredLanguage(String language) {
        if (!"en".equals(language) && !"ta".equals(language)) {
            throw new BadRequestException("Unsupported language. Allowed: en, ta");
        }
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        User user = userRepository.findById(current.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User account not found"));
        user.setPreferredLanguage(language);
        return UserSummaryDto.from(userRepository.save(user));
    }

    public PageResponse<UserSummaryDto> listUsers(Role role, int page, int size) {
        PageRequest pageable = PageRequest.of(Math.max(0, page), Math.min(50, Math.max(1, size)),
                Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<User> users = role == null
                ? userRepository.findAll(pageable)
                : userRepository.findByRole(role, pageable);
        return PageResponse.from(users.map(UserSummaryDto::from));
    }

    public UserSummaryDto updateUserStatus(String userId, AccountStatus status, String ipAddress) {
        UserPrincipal admin = SecurityUtils.requireCurrentUser();
        if (admin.getId().equals(userId) && status == AccountStatus.SUSPENDED) {
            throw new BadRequestException("Administrators cannot suspend their own account.");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setStatus(status);
        User saved = userRepository.save(user);

        if (status == AccountStatus.SUSPENDED) {
            var activeTokens = refreshTokenRepository.findByUserIdAndRevokedFalse(userId);
            activeTokens.forEach(rt -> {
                rt.setRevoked(true);
                rt.setRevokedAt(Instant.now());
            });
            refreshTokenRepository.saveAll(activeTokens);
        }

        auditService.log(admin.getId(), admin.getRole().name(), "USER_STATUS_UPDATED",
                "User", userId, "Status changed to " + status, ipAddress);
        return UserSummaryDto.from(saved);
    }
}

