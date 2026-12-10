package com.kaivalam.backend.user.controller;

import com.kaivalam.backend.common.constants.AppConstants;
import com.kaivalam.backend.common.response.ApiResponse;
import com.kaivalam.backend.common.response.PageResponse;
import com.kaivalam.backend.user.dto.UpdateAccountStatusRequest;
import com.kaivalam.backend.user.dto.UpdateUserProfileRequest;
import com.kaivalam.backend.user.dto.UserSummaryDto;
import com.kaivalam.backend.user.model.Role;
import com.kaivalam.backend.user.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping(AppConstants.API_V1 + "/users")
@RequiredArgsConstructor
@Tag(name = "Users", description = "Authenticated user profile and admin account management")
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    @Operation(summary = "Get current authenticated user")
    public ApiResponse<UserSummaryDto> getMe() {
        return ApiResponse.ok(userService.getCurrentUserProfile());
    }

    @PatchMapping("/me/profile")
    @Operation(summary = "Update current user's account and role profile")
    public ApiResponse<UserSummaryDto> updateMyProfile(
            @Valid @RequestBody UpdateUserProfileRequest request
    ) {
        return ApiResponse.ok("Profile updated", userService.updateCurrentUserProfile(request));
    }

    @PatchMapping("/me/language")
    @Operation(summary = "Update preferred UI language")
    public ApiResponse<UserSummaryDto> updateLanguage(@RequestBody Map<String, String> body) {
        return ApiResponse.ok("Language updated", userService.updatePreferredLanguage(body.get("language")));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "List users (Admin only)")
    public ApiResponse<PageResponse<UserSummaryDto>> listUsers(
            @RequestParam(required = false) Role role,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ApiResponse.ok(userService.listUsers(role, page, size));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update user account status (Admin only)")
    public ApiResponse<UserSummaryDto> updateStatus(
            @PathVariable String id,
            @Valid @RequestBody UpdateAccountStatusRequest request,
            HttpServletRequest httpRequest
    ) {
        return ApiResponse.ok("Account status updated",
                userService.updateUserStatus(id, request.getStatus(), httpRequest.getRemoteAddr()));
    }
}

