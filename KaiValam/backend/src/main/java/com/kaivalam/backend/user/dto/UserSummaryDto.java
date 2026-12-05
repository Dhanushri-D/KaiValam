package com.kaivalam.backend.user.dto;

import com.kaivalam.backend.user.model.AccountStatus;
import com.kaivalam.backend.user.model.Role;
import com.kaivalam.backend.user.model.User;
import lombok.Builder;
import lombok.Getter;

import java.time.Instant;

@Getter
@Builder
public class UserSummaryDto {
    private final String id;
    private final String email;
    private final String phone;
    private final String fullName;
    private final Role role;
    private final AccountStatus status;
    private final String profileImageUrl;
    private final String preferredLanguage;
    private final Instant lastLoginAt;
    private final Instant createdAt;

    public static UserSummaryDto from(User user) {
        return UserSummaryDto.builder()
                .id(user.getId())
                .email(user.getEmail())
                .phone(user.getPhone())
                .fullName(user.getFullName())
                .role(user.getRole())
                .status(user.getStatus())
                .profileImageUrl(user.getProfileImageUrl())
                .preferredLanguage(user.getPreferredLanguage())
                .lastLoginAt(user.getLastLoginAt())
                .createdAt(user.getCreatedAt())
                .build();
    }
}

