package com.kaivalam.backend.auth.controller;

import com.kaivalam.backend.auth.dto.*;
import com.kaivalam.backend.auth.service.AuthService;
import com.kaivalam.backend.common.constants.AppConstants;
import com.kaivalam.backend.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping(AppConstants.API_V1 + "/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Role-based registration, JWT sign-in, refresh token rotation, and password recovery")
public class AuthController {

    private final AuthService authService;

    @GetMapping("/csrf")
    @Operation(summary = "Issue CSRF token cookie for refresh and logout operations")
    public ApiResponse<Map<String, String>> csrf(CsrfToken csrfToken) {
        return ApiResponse.ok(Map.of(
                "headerName", csrfToken.getHeaderName(),
                "token", csrfToken.getToken()
        ));
    }

    @PostMapping("/register/artisan")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Register a new Artisan account")
    public ApiResponse<AuthResponse> registerArtisan(
            @Valid @RequestBody ArtisanRegisterRequest request,
            HttpServletRequest httpReq,
            HttpServletResponse httpRes
    ) {
        return ApiResponse.ok("Artisan account created successfully",
                authService.registerArtisan(request, httpReq, httpRes));
    }

    @PostMapping("/register/supplier")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Register a new Supplier account")
    public ApiResponse<AuthResponse> registerSupplier(
            @Valid @RequestBody SupplierRegisterRequest request,
            HttpServletRequest httpReq,
            HttpServletResponse httpRes
    ) {
        return ApiResponse.ok("Supplier account created successfully",
                authService.registerSupplier(request, httpReq, httpRes));
    }

    @PostMapping("/register/customer")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Register a new Customer account")
    public ApiResponse<AuthResponse> registerCustomer(
            @Valid @RequestBody CustomerRegisterRequest request,
            HttpServletRequest httpReq,
            HttpServletResponse httpRes
    ) {
        return ApiResponse.ok("Customer account created successfully",
                authService.registerCustomer(request, httpReq, httpRes));
    }

    @PostMapping("/login")
    @Operation(summary = "Authenticate with email or phone number and password")
    public ApiResponse<AuthResponse> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpReq,
            HttpServletResponse httpRes
    ) {
        return ApiResponse.ok("Signed in successfully",
                authService.login(request, httpReq, httpRes));
    }

    @PostMapping("/refresh")
    @Operation(summary = "Rotate HttpOnly refresh cookie and issue a new access token")
    public ApiResponse<AuthResponse> refresh(HttpServletRequest httpReq, HttpServletResponse httpRes) {
        return ApiResponse.ok(authService.refresh(httpReq, httpRes));
    }

    @PostMapping("/logout")
    @Operation(summary = "Revoke refresh token and clear session cookie")
    public ApiResponse<Void> logout(HttpServletRequest httpReq, HttpServletResponse httpRes) {
        authService.logout(httpReq, httpRes);
        return ApiResponse.ok("Logged out successfully", null);
    }

    @PostMapping("/forgot-password")
    @Operation(summary = "Request a password reset token (non-enumerating)")
    public ApiResponse<Void> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request,
            HttpServletRequest httpReq
    ) {
        authService.forgotPassword(request, httpReq);
        return ApiResponse.ok("If an account exists for that email, reset instructions have been processed.", null);
    }

    @PostMapping("/reset-password")
    @Operation(summary = "Reset password using a valid single-use reset token")
    public ApiResponse<Void> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request,
            HttpServletRequest httpReq
    ) {
        authService.resetPassword(request, httpReq);
        return ApiResponse.ok("Password has been reset successfully. Please sign in.", null);
    }
}

