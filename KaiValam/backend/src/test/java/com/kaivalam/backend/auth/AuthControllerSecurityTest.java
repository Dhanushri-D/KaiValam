package com.kaivalam.backend.auth;

import com.kaivalam.backend.auth.controller.AuthController;
import com.kaivalam.backend.auth.repository.RevokedTokenRepository;
import com.kaivalam.backend.auth.service.AuthService;
import com.kaivalam.backend.common.exception.GlobalExceptionHandler;
import com.kaivalam.backend.config.AppProperties;
import com.kaivalam.backend.config.CorsConfig;
import com.kaivalam.backend.security.*;
import com.kaivalam.backend.user.controller.UserController;
import com.kaivalam.backend.user.model.AccountStatus;
import com.kaivalam.backend.user.model.Role;
import com.kaivalam.backend.user.model.User;
import com.kaivalam.backend.user.service.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {AuthController.class, UserController.class})
@Import({
        SecurityConfig.class,
        CorsConfig.class,
        JwtService.class,
        JwtAuthenticationFilter.class,
        RestAuthenticationEntryPoint.class,
        RestAccessDeniedHandler.class,
        GlobalExceptionHandler.class
})
@EnableConfigurationProperties(AppProperties.class)
class AuthControllerSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtService jwtService;

    @MockitoBean
    private AuthService authService;

    @MockitoBean
    private UserService userService;

    @MockitoBean
    private CustomUserDetailsService customUserDetailsService;

    @MockitoBean
    private RevokedTokenRepository revokedTokenRepository;

    @Test
    void protectedEndpointRejectsAnonymousRequestsWith401() throws Exception {
        mockMvc.perform(get("/api/v1/users/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void adminEndpointRejectsCustomerRoleWith403() throws Exception {
        User customer = User.builder()
                .id("cust-1")
                .email("buyer@kaivalam.in")
                .phone("+919840122310")
                .fullName("Divya Krishnan")
                .passwordHash("hash")
                .role(Role.CUSTOMER)
                .status(AccountStatus.ACTIVE)
                .build();
        UserPrincipal principal = new UserPrincipal(customer);
        when(customUserDetailsService.loadUserById("cust-1")).thenReturn(principal);

        String token = jwtService.generateAccessToken(principal);

        mockMvc.perform(get("/api/v1/users")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void publicAdminRegistrationEndpointDoesNotExist() throws Exception {
        mockMvc.perform(post("/api/v1/auth/register/admin")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"x@y.com\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void artisanRegistrationValidatesPayload() throws Exception {
        mockMvc.perform(post("/api/v1/auth/register/artisan")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"invalid-email\",\"password\":\"weak\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.fieldErrors.email").exists());
    }

    @Test
    void refreshEndpointRequiresCsrfToken() throws Exception {
        mockMvc.perform(post("/api/v1/auth/refresh"))
                .andExpect(status().isForbidden());
    }

    @Test
    void weakPasswordWithoutSpecialCharIsRejectedByBackendValidation() throws Exception {
        mockMvc.perform(post("/api/v1/auth/register/customer")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"Ananya\",\"email\":\"ananya@kaivalam.test\",\"phone\":\"+919842200011\",\"password\":\"CraftPass123\",\"confirmPassword\":\"CraftPass123\",\"deliveryAddress\":\"12 Main St\",\"city\":\"Chennai\",\"district\":\"Chennai\",\"state\":\"Tamil Nadu\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.password").exists());
    }

    @Test
    void revokedJwtAccessTokenIsRejectedWith401() throws Exception {
        User u = User.builder()
                .id("u-revoked").email("rev@kaivalam.test").phone("+919000000999")
                .fullName("Revoked User").passwordHash("hash").role(Role.CUSTOMER).status(AccountStatus.ACTIVE)
                .build();
        String token = jwtService.generateAccessToken(new UserPrincipal(u));
        String jti = jwtService.extractJti(token);
        when(revokedTokenRepository.existsByJti(jti)).thenReturn(true);

        mockMvc.perform(get("/api/v1/users/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized());
    }
}
