package com.kaivalam.backend.auth.service;

import com.kaivalam.backend.artisan.model.ArtisanProfile;
import com.kaivalam.backend.artisan.repository.ArtisanProfileRepository;
import com.kaivalam.backend.audit.service.AuditService;
import com.kaivalam.backend.auth.dto.*;
import com.kaivalam.backend.auth.model.PasswordResetToken;
import com.kaivalam.backend.auth.model.RefreshToken;
import com.kaivalam.backend.auth.model.RevokedToken;
import com.kaivalam.backend.auth.repository.PasswordResetTokenRepository;
import com.kaivalam.backend.auth.repository.RefreshTokenRepository;
import com.kaivalam.backend.auth.repository.RevokedTokenRepository;
import com.kaivalam.backend.cluster.model.Cluster;
import com.kaivalam.backend.cluster.model.ClusterMembership;
import com.kaivalam.backend.cluster.repository.ClusterMembershipRepository;
import com.kaivalam.backend.cluster.repository.ClusterRepository;
import com.kaivalam.backend.common.constants.AppConstants;
import com.kaivalam.backend.common.exception.BadRequestException;
import com.kaivalam.backend.common.exception.ConflictException;
import com.kaivalam.backend.common.exception.UnauthorizedException;
import com.kaivalam.backend.common.util.CodeGenerator;
import com.kaivalam.backend.config.AppProperties;
import com.kaivalam.backend.customer.model.CustomerProfile;
import com.kaivalam.backend.customer.repository.CustomerProfileRepository;
import com.kaivalam.backend.security.AuthRateLimiter;
import com.kaivalam.backend.security.JwtService;
import com.kaivalam.backend.security.UserPrincipal;
import com.kaivalam.backend.supplier.model.SupplierProfile;
import com.kaivalam.backend.supplier.repository.SupplierProfileRepository;
import com.kaivalam.backend.user.dto.UserSummaryDto;
import com.kaivalam.backend.user.model.AccountStatus;
import com.kaivalam.backend.user.model.Role;
import com.kaivalam.backend.user.model.User;
import com.kaivalam.backend.user.repository.UserRepository;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final ArtisanProfileRepository artisanProfileRepository;
    private final SupplierProfileRepository supplierProfileRepository;
    private final CustomerProfileRepository customerProfileRepository;
    private final ClusterRepository clusterRepository;
    private final ClusterMembershipRepository clusterMembershipRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final RevokedTokenRepository revokedTokenRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final AppProperties appProperties;
    private final AuthRateLimiter authRateLimiter;
    private final AuditService auditService;

    public AuthResponse registerArtisan(ArtisanRegisterRequest req, HttpServletRequest httpReq, HttpServletResponse httpRes) {
        authRateLimiter.checkAllowed("register:" + httpReq.getRemoteAddr());
        validatePasswordConfirmation(req.getPassword(), req.getConfirmPassword());

        User user = createUserAccount(
                req.getFullName(),
                req.getEmail(),
                req.getPhone(),
                req.getPassword(),
                Role.ARTISAN,
                req.getProfileImageUrl(),
                req.getPreferredLanguage()
        );

        String businessName = (req.getBusinessName() != null && !req.getBusinessName().isBlank())
                ? req.getBusinessName().trim()
                : req.getFullName().trim() + " Craft Studio";

        String baseSlug = CodeGenerator.slugify(businessName);
        String slug = artisanProfileRepository.existsBySlug(baseSlug)
                ? baseSlug + "-" + CodeGenerator.nextCode("S").toLowerCase()
                : baseSlug;

        Cluster cluster = ensureDefaultCluster(req.getDistrict(), req.getState());

        ArtisanProfile profile = ArtisanProfile.builder()
                .userId(user.getId())
                .artisanCode(CodeGenerator.nextCode("ART"))
                .fullName(user.getFullName())
                .businessName(businessName)
                .slug(slug)
                .storeUrl("kaivalam.in/store/" + slug)
                .category(req.getCategory().trim())
                .skills(req.getSkills() != null ? req.getSkills() : List.of(req.getCategory().trim()))
                .experienceYears(req.getExperienceYears() != null ? req.getExperienceYears() : 1)
                .address(req.getAddress().trim())
                .village(req.getVillage().trim())
                .district(req.getDistrict().trim())
                .state(req.getState().trim())
                .clusterId(cluster.getId())
                .groupName(req.getClusterInfo() != null && !req.getClusterInfo().isBlank()
                        ? req.getClusterInfo().trim()
                        : req.getDistrict().trim() + " Artisan Cluster")
                .profileImageUrl(req.getProfileImageUrl())
                .description(req.getDescription() != null && !req.getDescription().isBlank()
                        ? req.getDescription().trim()
                        : "Handcrafted " + req.getCategory().trim() + " from " + req.getVillage().trim())
                .storeCategories(List.of(req.getCategory().trim()))
                .verificationStatus("VERIFIED")
                .isPublished(true)
                .build();
        ArtisanProfile savedProfile = artisanProfileRepository.save(profile);

        clusterMembershipRepository.save(ClusterMembership.builder()
                .clusterId(cluster.getId())
                .artisanProfileId(savedProfile.getId())
                .groupName(savedProfile.getGroupName())
                .build());

        auditService.log(user.getId(), Role.ARTISAN.name(), "ARTISAN_REGISTERED", "User", user.getId(),
                "Registered artisan " + savedProfile.getArtisanCode(), httpReq.getRemoteAddr());

        return issueSession(user, true, httpReq, httpRes);
    }

    public AuthResponse registerSupplier(SupplierRegisterRequest req, HttpServletRequest httpReq, HttpServletResponse httpRes) {
        authRateLimiter.checkAllowed("register:" + httpReq.getRemoteAddr());
        validatePasswordConfirmation(req.getPassword(), req.getConfirmPassword());

        User user = createUserAccount(
                req.getOwnerName(),
                req.getEmail(),
                req.getPhone(),
                req.getPassword(),
                Role.SUPPLIER,
                req.getLogoUrl(),
                req.getPreferredLanguage()
        );

        SupplierProfile profile = SupplierProfile.builder()
                .userId(user.getId())
                .supplierCode(CodeGenerator.nextCode("SUP"))
                .businessName(req.getBusinessName().trim())
                .ownerName(req.getOwnerName().trim())
                .email(user.getEmail())
                .phone(user.getPhone())
                .address(req.getBusinessAddress().trim())
                .villageOrCity(req.getVillageOrCity().trim())
                .district(req.getDistrict().trim())
                .state(req.getState().trim())
                .materialCategories(req.getMaterialCategories())
                .businessDescription(req.getBusinessDescription().trim())
                .logoUrl(req.getLogoUrl())
                .verified(true)
                .active(true)
                .build();
        supplierProfileRepository.save(profile);

        auditService.log(user.getId(), Role.SUPPLIER.name(), "SUPPLIER_REGISTERED", "User", user.getId(),
                "Registered supplier " + profile.getSupplierCode(), httpReq.getRemoteAddr());

        return issueSession(user, true, httpReq, httpRes);
    }

    public AuthResponse registerCustomer(CustomerRegisterRequest req, HttpServletRequest httpReq, HttpServletResponse httpRes) {
        authRateLimiter.checkAllowed("register:" + httpReq.getRemoteAddr());
        validatePasswordConfirmation(req.getPassword(), req.getConfirmPassword());

        User user = createUserAccount(
                req.getFullName(),
                req.getEmail(),
                req.getPhone(),
                req.getPassword(),
                Role.CUSTOMER,
                req.getProfileImageUrl(),
                req.getPreferredLanguage()
        );

        CustomerProfile profile = CustomerProfile.builder()
                .userId(user.getId())
                .customerCode(CodeGenerator.nextCode("CUST"))
                .fullName(user.getFullName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .deliveryAddress(req.getDeliveryAddress().trim())
                .city(req.getCity().trim())
                .district(req.getDistrict().trim())
                .state(req.getState().trim())
                .profileImageUrl(req.getProfileImageUrl())
                .build();
        customerProfileRepository.save(profile);

        auditService.log(user.getId(), Role.CUSTOMER.name(), "CUSTOMER_REGISTERED", "User", user.getId(),
                "Registered customer " + profile.getCustomerCode(), httpReq.getRemoteAddr());

        return issueSession(user, true, httpReq, httpRes);
    }

    public AuthResponse login(LoginRequest req, HttpServletRequest httpReq, HttpServletResponse httpRes) {
        authRateLimiter.checkAllowed("login:" + httpReq.getRemoteAddr() + ":" + req.getIdentifier().trim().toLowerCase());

        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.getIdentifier().trim(), req.getPassword())
        );
        UserPrincipal principal = (UserPrincipal) auth.getPrincipal();

        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new UnauthorizedException("Invalid credentials"));
        user.setLastLoginAt(Instant.now());
        user = userRepository.save(user);

        auditService.log(user.getId(), user.getRole().name(), "USER_LOGIN", "User", user.getId(),
                "Successful login", httpReq.getRemoteAddr());

        return issueSession(user, req.isRememberMe(), httpReq, httpRes);
    }

    public AuthResponse refresh(HttpServletRequest httpReq, HttpServletResponse httpRes) {
        String rawRefreshToken = extractCookie(httpReq, AppConstants.REFRESH_COOKIE_NAME);
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            throw new UnauthorizedException("Refresh session missing. Please sign in again.");
        }

        String tokenHash = CodeGenerator.sha256Hex(rawRefreshToken);
        RefreshToken existing = refreshTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new UnauthorizedException("Invalid refresh session."));

        if (existing.isRevoked()) {
            // Token reuse detected: revoke the entire token family immediately
            List<RefreshToken> familyTokens = refreshTokenRepository.findByFamilyIdAndRevokedFalse(existing.getFamilyId());
            Instant now = Instant.now();
            familyTokens.forEach(t -> {
                t.setRevoked(true);
                t.setRevokedAt(now);
            });
            refreshTokenRepository.saveAll(familyTokens);
            clearRefreshCookie(httpRes);
            throw new UnauthorizedException("Refresh token reuse detected. Please sign in again.");
        }

        if (existing.getExpiresAt().isBefore(Instant.now())) {
            existing.setRevoked(true);
            existing.setRevokedAt(Instant.now());
            refreshTokenRepository.save(existing);
            clearRefreshCookie(httpRes);
            throw new UnauthorizedException("Refresh session expired. Please sign in again.");
        }

        User user = userRepository.findById(existing.getUserId())
                .orElseThrow(() -> new UnauthorizedException("Account no longer available."));
        if (user.getStatus() != AccountStatus.ACTIVE) {
            throw new UnauthorizedException("Account is not active.");
        }

        String newRawRefresh = CodeGenerator.generateOpaqueToken();
        String newHash = CodeGenerator.sha256Hex(newRawRefresh);
        existing.setRevoked(true);
        existing.setRevokedAt(Instant.now());
        existing.setReplacedByTokenHash(newHash);
        refreshTokenRepository.save(existing);

        RefreshToken rotated = RefreshToken.builder()
                .userId(user.getId())
                .tokenHash(newHash)
                .familyId(existing.getFamilyId())
                .expiresAt(Instant.now().plusMillis(appProperties.getJwt().getRefreshExpirationMs()))
                .userAgent(httpReq.getHeader(HttpHeaders.USER_AGENT))
                .ipAddress(httpReq.getRemoteAddr())
                .build();
        refreshTokenRepository.save(rotated);

        writeRefreshCookie(httpRes, newRawRefresh, true);

        UserPrincipal principal = new UserPrincipal(user);
        String accessToken = jwtService.generateAccessToken(principal);

        return AuthResponse.builder()
                .accessToken(accessToken)
                .expiresInMs(appProperties.getJwt().getAccessExpirationMs())
                .user(UserSummaryDto.from(user))
                .build();
    }

    public void logout(HttpServletRequest httpReq, HttpServletResponse httpRes) {
        String rawRefreshToken = extractCookie(httpReq, AppConstants.REFRESH_COOKIE_NAME);
        if (rawRefreshToken != null && !rawRefreshToken.isBlank()) {
            String hash = CodeGenerator.sha256Hex(rawRefreshToken);
            refreshTokenRepository.findByTokenHash(hash).ifPresent(rt -> {
                List<RefreshToken> familyTokens = refreshTokenRepository.findByFamilyIdAndRevokedFalse(rt.getFamilyId());
                Instant now = Instant.now();
                if (familyTokens.isEmpty()) {
                    rt.setRevoked(true);
                    rt.setRevokedAt(now);
                    refreshTokenRepository.save(rt);
                } else {
                    familyTokens.forEach(t -> {
                        t.setRevoked(true);
                        t.setRevokedAt(now);
                    });
                    refreshTokenRepository.saveAll(familyTokens);
                }
            });
        }
        String authHeader = httpReq.getHeader(HttpHeaders.AUTHORIZATION);
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String accessToken = authHeader.substring(7).trim();
            try {
                var claims = jwtService.parseAndValidate(accessToken);
                String jti = claims.getId();
                if (jti != null && !revokedTokenRepository.existsByJti(jti)) {
                    Instant exp = claims.getExpiration() != null
                            ? claims.getExpiration().toInstant()
                            : Instant.now().plusMillis(appProperties.getJwt().getAccessExpirationMs());
                    revokedTokenRepository.save(RevokedToken.builder()
                            .jti(jti)
                            .userId(claims.getSubject())
                            .expiresAt(exp)
                            .revokedAt(Instant.now())
                            .build());
                }
            } catch (Exception ignored) {
                // Expired or invalid access token does not need revocation persistence
            }
        }
        clearRefreshCookie(httpRes);
    }

    public void forgotPassword(ForgotPasswordRequest req, HttpServletRequest httpReq) {
        authRateLimiter.checkAllowed("forgot:" + httpReq.getRemoteAddr());
        String normalizedEmail = CodeGenerator.normalizeEmail(req.getEmail());

        // Always succeed without leaking whether the email exists
        userRepository.findByEmail(normalizedEmail).ifPresent(user -> {
            String rawToken = CodeGenerator.generateOpaqueToken();
            PasswordResetToken resetToken = PasswordResetToken.builder()
                    .userId(user.getId())
                    .tokenHash(CodeGenerator.sha256Hex(rawToken))
                    .expiresAt(Instant.now().plus(Duration.ofMinutes(30)))
                    .used(false)
                    .build();
            passwordResetTokenRepository.save(resetToken);
            auditService.log(user.getId(), user.getRole().name(), "PASSWORD_RESET_REQUESTED",
                    "User", user.getId(), "Single-use password reset token generated", httpReq.getRemoteAddr());
            log.info("Password reset token generated for user {} (email delivery not configured in prototype)", user.getId());
        });
    }

    public void resetPassword(ResetPasswordRequest req, HttpServletRequest httpReq) {
        validatePasswordConfirmation(req.getNewPassword(), req.getConfirmPassword());

        String hash = CodeGenerator.sha256Hex(req.getToken().trim());
        PasswordResetToken resetToken = passwordResetTokenRepository.findByTokenHash(hash)
                .orElseThrow(() -> new BadRequestException("Invalid or expired password reset token."));

        if (resetToken.isUsed() || resetToken.getExpiresAt().isBefore(Instant.now())) {
            throw new BadRequestException("Password reset token has expired or already been used.");
        }

        User user = userRepository.findById(resetToken.getUserId())
                .orElseThrow(() -> new BadRequestException("User account not found."));

        user.setPasswordHash(passwordEncoder.encode(req.getNewPassword()));
        userRepository.save(user);

        resetToken.setUsed(true);
        resetToken.setUsedAt(Instant.now());
        passwordResetTokenRepository.save(resetToken);

        // Revoke all existing refresh sessions
        List<RefreshToken> activeTokens = refreshTokenRepository.findByUserIdAndRevokedFalse(user.getId());
        Instant now = Instant.now();
        activeTokens.forEach(t -> {
            t.setRevoked(true);
            t.setRevokedAt(now);
        });
        refreshTokenRepository.saveAll(activeTokens);

        auditService.log(user.getId(), user.getRole().name(), "PASSWORD_RESET_COMPLETED",
                "User", user.getId(), "Password updated and active sessions revoked", httpReq.getRemoteAddr());
    }

    private User createUserAccount(
            String fullName,
            String email,
            String phone,
            String rawPassword,
            Role role,
            String profileImageUrl,
            String preferredLanguage
    ) {
        String normalizedEmail = CodeGenerator.normalizeEmail(email);
        String normalizedPhone = CodeGenerator.normalizePhone(phone);

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new ConflictException("An account with this email already exists.");
        }
        if (userRepository.existsByPhone(normalizedPhone)) {
            throw new ConflictException("An account with this phone number already exists.");
        }

        String lang = ("ta".equals(preferredLanguage)) ? "ta" : "en";

        User user = User.builder()
                .fullName(fullName.trim())
                .email(normalizedEmail)
                .phone(normalizedPhone)
                .passwordHash(passwordEncoder.encode(rawPassword))
                .role(role)
                .status(AccountStatus.ACTIVE)
                .emailVerified(true)
                .profileImageUrl(profileImageUrl)
                .preferredLanguage(lang)
                .build();

        return userRepository.save(user);
    }

    private AuthResponse issueSession(User user, boolean rememberMe, HttpServletRequest httpReq, HttpServletResponse httpRes) {
        UserPrincipal principal = new UserPrincipal(user);
        String accessToken = jwtService.generateAccessToken(principal);

        String rawRefreshToken = CodeGenerator.generateOpaqueToken();
        RefreshToken refreshEntity = RefreshToken.builder()
                .userId(user.getId())
                .tokenHash(CodeGenerator.sha256Hex(rawRefreshToken))
                .familyId(UUID.randomUUID().toString())
                .expiresAt(Instant.now().plusMillis(appProperties.getJwt().getRefreshExpirationMs()))
                .userAgent(httpReq.getHeader(HttpHeaders.USER_AGENT))
                .ipAddress(httpReq.getRemoteAddr())
                .build();
        refreshTokenRepository.save(refreshEntity);

        writeRefreshCookie(httpRes, rawRefreshToken, rememberMe);

        return AuthResponse.builder()
                .accessToken(accessToken)
                .expiresInMs(appProperties.getJwt().getAccessExpirationMs())
                .user(UserSummaryDto.from(user))
                .build();
    }

    private void writeRefreshCookie(HttpServletResponse response, String rawToken, boolean persistent) {
        long maxAgeSeconds = persistent ? (appProperties.getJwt().getRefreshExpirationMs() / 1000L) : -1L;
        ResponseCookie cookie = ResponseCookie.from(AppConstants.REFRESH_COOKIE_NAME, rawToken)
                .httpOnly(true)
                .secure(appProperties.getJwt().isCookieSecure())
                .sameSite(appProperties.getJwt().getCookieSameSite())
                .path("/api/v1/auth")
                .maxAge(maxAgeSeconds)
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }

    private void clearRefreshCookie(HttpServletResponse response) {
        ResponseCookie cookie = ResponseCookie.from(AppConstants.REFRESH_COOKIE_NAME, "")
                .httpOnly(true)
                .secure(appProperties.getJwt().isCookieSecure())
                .sameSite(appProperties.getJwt().getCookieSameSite())
                .path("/api/v1/auth")
                .maxAge(0)
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }

    private String extractCookie(HttpServletRequest request, String name) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) return null;
        for (Cookie cookie : cookies) {
            if (name.equals(cookie.getName())) {
                return cookie.getValue();
            }
        }
        return null;
    }

    private void validatePasswordConfirmation(String password, String confirmPassword) {
        if (!password.equals(confirmPassword)) {
            throw new BadRequestException("Password and confirmation password do not match.");
        }
    }

    private Cluster ensureDefaultCluster(String district, String state) {
        return clusterRepository.findByCode(AppConstants.DEFAULT_CLUSTER_CODE)
                .orElseGet(() -> clusterRepository.save(Cluster.builder()
                        .code(AppConstants.DEFAULT_CLUSTER_CODE)
                        .name(AppConstants.DEFAULT_CLUSTER_NAME)
                        .district(district != null ? district : "Coimbatore")
                        .state(state != null ? state : "Tamil Nadu")
                        .description("Primary rural artisan manufacturing cluster")
                        .active(true)
                        .build()));
    }
}
