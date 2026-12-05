package com.kaivalam.backend.auth;

import com.kaivalam.backend.artisan.model.ArtisanProfile;
import com.kaivalam.backend.artisan.repository.ArtisanProfileRepository;
import com.kaivalam.backend.audit.service.AuditService;
import com.kaivalam.backend.auth.dto.*;
import com.kaivalam.backend.auth.model.PasswordResetToken;
import com.kaivalam.backend.auth.model.RefreshToken;
import com.kaivalam.backend.auth.repository.PasswordResetTokenRepository;
import com.kaivalam.backend.auth.repository.RefreshTokenRepository;
import com.kaivalam.backend.auth.repository.RevokedTokenRepository;
import com.kaivalam.backend.auth.service.AuthService;
import com.kaivalam.backend.cluster.model.Cluster;
import com.kaivalam.backend.cluster.repository.ClusterMembershipRepository;
import com.kaivalam.backend.cluster.repository.ClusterRepository;
import com.kaivalam.backend.common.constants.AppConstants;
import com.kaivalam.backend.common.exception.BadRequestException;
import com.kaivalam.backend.common.exception.ConflictException;
import com.kaivalam.backend.common.exception.UnauthorizedException;
import com.kaivalam.backend.common.util.CodeGenerator;
import com.kaivalam.backend.config.AppProperties;
import com.kaivalam.backend.customer.repository.CustomerProfileRepository;
import com.kaivalam.backend.security.AuthRateLimiter;
import com.kaivalam.backend.security.JwtService;
import com.kaivalam.backend.security.UserPrincipal;
import com.kaivalam.backend.supplier.repository.SupplierProfileRepository;
import com.kaivalam.backend.user.model.AccountStatus;
import com.kaivalam.backend.user.model.Role;
import com.kaivalam.backend.user.model.User;
import com.kaivalam.backend.user.repository.UserRepository;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private ArtisanProfileRepository artisanProfileRepository;
    @Mock private SupplierProfileRepository supplierProfileRepository;
    @Mock private CustomerProfileRepository customerProfileRepository;
    @Mock private ClusterRepository clusterRepository;
    @Mock private ClusterMembershipRepository clusterMembershipRepository;
    @Mock private RefreshTokenRepository refreshTokenRepository;
    @Mock private RevokedTokenRepository revokedTokenRepository;
    @Mock private PasswordResetTokenRepository passwordResetTokenRepository;
    @Mock private AuthenticationManager authenticationManager;
    @Mock private AuditService auditService;

    private PasswordEncoder passwordEncoder;
    private JwtService jwtService;
    private AuthRateLimiter rateLimiter;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder(4);
        AppProperties props = new AppProperties();
        props.getJwt().setSecret("unit-test-secret-key-with-sufficient-length-2026");
        props.getJwt().setAccessExpirationMs(900_000L);
        props.getJwt().setRefreshExpirationMs(604_800_000L);
        jwtService = new JwtService(props);
        // invoke init via reflection-free package-private test or subclass
        try {
            var m = JwtService.class.getDeclaredMethod("init");
            m.setAccessible(true);
            m.invoke(jwtService);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
        rateLimiter = new AuthRateLimiter();
        authService = new AuthService(
                userRepository,
                artisanProfileRepository,
                supplierProfileRepository,
                customerProfileRepository,
                clusterRepository,
                clusterMembershipRepository,
                refreshTokenRepository,
                revokedTokenRepository,
                passwordResetTokenRepository,
                passwordEncoder,
                authenticationManager,
                jwtService,
                props,
                rateLimiter,
                auditService
        );
    }

    @Test
    void registerArtisanHashesPasswordCreatesProfileAndSetsRefreshCookie() {
        ArtisanRegisterRequest req = new ArtisanRegisterRequest();
        req.setFullName("Meena Sundaram");
        req.setEmail("Meena@kaivalam.in");
        req.setPhone("+91 98422 45102");
        req.setPassword("CraftPass123");
        req.setConfirmPassword("CraftPass123");
        req.setAddress("12 RS Puram");
        req.setVillage("Coimbatore");
        req.setDistrict("Coimbatore");
        req.setState("Tamil Nadu");
        req.setCategory("Thread Bangles");
        req.setSkills(List.of("Silk Thread", "Kundan"));
        req.setExperienceYears(5);

        when(userRepository.existsByEmail("meena@kaivalam.in")).thenReturn(false);
        when(userRepository.existsByPhone("+919842245102")).thenReturn(false);
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId("u-1");
            return u;
        });
        when(clusterRepository.findByCode(AppConstants.DEFAULT_CLUSTER_CODE))
                .thenReturn(Optional.of(Cluster.builder().id("clu-1").code(AppConstants.DEFAULT_CLUSTER_CODE).build()));
        when(artisanProfileRepository.existsBySlug(anyString())).thenReturn(false);
        when(artisanProfileRepository.save(any(ArtisanProfile.class))).thenAnswer(inv -> {
            ArtisanProfile p = inv.getArgument(0);
            p.setId("art-1");
            return p;
        });

        MockHttpServletRequest httpReq = new MockHttpServletRequest();
        MockHttpServletResponse httpRes = new MockHttpServletResponse();

        AuthResponse res = authService.registerArtisan(req, httpReq, httpRes);

        assertThat(res.getAccessToken()).isNotBlank();
        assertThat(res.getUser().getRole()).isEqualTo(Role.ARTISAN);
        assertThat(httpRes.getHeader("Set-Cookie")).contains(AppConstants.REFRESH_COOKIE_NAME);
        assertThat(httpRes.getHeader("Set-Cookie")).contains("HttpOnly");

        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        User savedUser = userCaptor.getValue();
        assertThat(savedUser.getPasswordHash()).isNotEqualTo("CraftPass123");
        assertThat(passwordEncoder.matches("CraftPass123", savedUser.getPasswordHash())).isTrue();
    }

    @Test
    void registerRejectsDuplicateEmail() {
        CustomerRegisterRequest req = new CustomerRegisterRequest();
        req.setFullName("Divya Krishnan");
        req.setEmail("divya@kaivalam.in");
        req.setPhone("+91 98401 22310");
        req.setPassword("BuyerPass123");
        req.setConfirmPassword("BuyerPass123");
        req.setDeliveryAddress("24 Anna Nagar");
        req.setCity("Chennai");
        req.setDistrict("Chennai");
        req.setState("Tamil Nadu");

        when(userRepository.existsByEmail("divya@kaivalam.in")).thenReturn(true);

        assertThatThrownBy(() -> authService.registerCustomer(req, new MockHttpServletRequest(), new MockHttpServletResponse()))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("email");
    }

    @Test
    void refreshRotatesTokenAndDetectsReuseAttack() {
        User user = User.builder()
                .id("u-9")
                .email("sup@kaivalam.in")
                .phone("+919000011111")
                .fullName("Cauvery Yarns")
                .passwordHash("hash")
                .role(Role.SUPPLIER)
                .status(AccountStatus.ACTIVE)
                .build();

        String rawRefresh = "raw-refresh-token-value";
        RefreshToken activeToken = RefreshToken.builder()
                .id("rt-1")
                .userId("u-9")
                .tokenHash(CodeGenerator.sha256Hex(rawRefresh))
                .familyId("fam-1")
                .expiresAt(Instant.now().plusSeconds(3600))
                .revoked(false)
                .build();

        when(refreshTokenRepository.findByTokenHash(CodeGenerator.sha256Hex(rawRefresh)))
                .thenReturn(Optional.of(activeToken));
        when(userRepository.findById("u-9")).thenReturn(Optional.of(user));

        MockHttpServletRequest req = new MockHttpServletRequest();
        req.setCookies(new Cookie(AppConstants.REFRESH_COOKIE_NAME, rawRefresh));
        MockHttpServletResponse res = new MockHttpServletResponse();

        AuthResponse rotated = authService.refresh(req, res);
        assertThat(rotated.getAccessToken()).isNotBlank();
        assertThat(activeToken.isRevoked()).isTrue();
        assertThat(activeToken.getReplacedByTokenHash()).isNotBlank();

        // Replay the revoked token -> entire family must be revoked
        when(refreshTokenRepository.findByFamilyIdAndRevokedFalse("fam-1")).thenReturn(List.of());
        assertThatThrownBy(() -> authService.refresh(req, new MockHttpServletResponse()))
                .isInstanceOf(UnauthorizedException.class)
                .hasMessageContaining("reuse");
    }

    @Test
    void loginAuthenticatesAndUpdatesLastLogin() {
        User user = User.builder()
                .id("u-2")
                .email("admin@kaivalam.in")
                .phone("+919000000000")
                .fullName("Cluster Admin")
                .passwordHash(passwordEncoder.encode("AdminPass123"))
                .role(Role.ADMIN)
                .status(AccountStatus.ACTIVE)
                .build();
        UserPrincipal principal = new UserPrincipal(user);

        when(authenticationManager.authenticate(any()))
                .thenReturn(new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities()));
        when(userRepository.findById("u-2")).thenReturn(Optional.of(user));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        LoginRequest req = new LoginRequest();
        req.setIdentifier("admin@kaivalam.in");
        req.setPassword("AdminPass123");
        req.setRememberMe(true);

        AuthResponse res = authService.login(req, new MockHttpServletRequest(), new MockHttpServletResponse());
        assertThat(res.getUser().getRole()).isEqualTo(Role.ADMIN);
        assertThat(res.getAccessToken()).isNotBlank();
    }

    @Test
    void resetPasswordRejectsUsedTokenAndValidatesConfirmation() {
        ResetPasswordRequest mismatch = new ResetPasswordRequest();
        mismatch.setToken("abc");
        mismatch.setNewPassword("NewPass123");
        mismatch.setConfirmPassword("Different123");

        assertThatThrownBy(() -> authService.resetPassword(mismatch, new MockHttpServletRequest()))
                .isInstanceOf(BadRequestException.class);

        ResetPasswordRequest usedReq = new ResetPasswordRequest();
        usedReq.setToken("tok-1");
        usedReq.setNewPassword("NewPass123");
        usedReq.setConfirmPassword("NewPass123");

        when(passwordResetTokenRepository.findByTokenHash(CodeGenerator.sha256Hex("tok-1")))
                .thenReturn(Optional.of(PasswordResetToken.builder()
                        .userId("u-1")
                        .tokenHash(CodeGenerator.sha256Hex("tok-1"))
                        .expiresAt(Instant.now().plusSeconds(300))
                        .used(true)
                        .build()));

        assertThatThrownBy(() -> authService.resetPassword(usedReq, new MockHttpServletRequest()))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("used");
    }
}
