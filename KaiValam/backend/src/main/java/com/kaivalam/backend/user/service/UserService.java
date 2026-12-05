package com.kaivalam.backend.user.service;

import com.kaivalam.backend.audit.service.AuditService;
import com.kaivalam.backend.auth.repository.RefreshTokenRepository;
import com.kaivalam.backend.common.exception.BadRequestException;
import com.kaivalam.backend.common.exception.ResourceNotFoundException;
import com.kaivalam.backend.common.response.PageResponse;
import com.kaivalam.backend.common.util.SecurityUtils;
import com.kaivalam.backend.security.UserPrincipal;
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

    public UserSummaryDto getCurrentUserProfile() {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        User user = userRepository.findById(current.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User account not found"));
        return UserSummaryDto.from(user);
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

