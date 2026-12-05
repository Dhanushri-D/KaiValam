package com.kaivalam.backend.security;

import com.kaivalam.backend.config.AppProperties;
import com.kaivalam.backend.user.model.AccountStatus;
import com.kaivalam.backend.user.model.Role;
import com.kaivalam.backend.user.model.User;
import io.jsonwebtoken.Claims;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class JwtServiceTest {

    private JwtService jwtService;

    @BeforeEach
    void setUp() {
        AppProperties props = new AppProperties();
        props.getJwt().setSecret("unit-test-secret-key-with-sufficient-length-2026");
        props.getJwt().setAccessExpirationMs(60_000L);
        jwtService = new JwtService(props);
        jwtService.init();
    }

    @Test
    void generatesAndValidatesTokenWithRoleClaim() {
        User user = User.builder()
                .id("user-123")
                .email("meena@kaivalam.in")
                .phone("+919842245102")
                .fullName("Meena Sundaram")
                .passwordHash("hashed")
                .role(Role.ARTISAN)
                .status(AccountStatus.ACTIVE)
                .build();

        String token = jwtService.generateAccessToken(new UserPrincipal(user));
        assertThat(jwtService.isValid(token)).isTrue();

        Claims claims = jwtService.parseAndValidate(token);
        assertThat(claims.getSubject()).isEqualTo("user-123");
        assertThat(claims.get("role", String.class)).isEqualTo("ARTISAN");
        assertThat(claims.get("email", String.class)).isEqualTo("meena@kaivalam.in");
    }

    @Test
    void rejectsTamperedToken() {
        assertThat(jwtService.isValid("invalid.jwt.token")).isFalse();
    }
}
