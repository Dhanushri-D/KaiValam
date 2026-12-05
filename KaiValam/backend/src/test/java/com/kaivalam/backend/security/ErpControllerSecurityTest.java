package com.kaivalam.backend.security;

import com.kaivalam.backend.admin.controller.AdminController;
import com.kaivalam.backend.admin.service.AdminService;
import com.kaivalam.backend.auth.repository.RevokedTokenRepository;
import com.kaivalam.backend.audit.repository.AuditLogRepository;
import com.kaivalam.backend.cluster.repository.ClusterRepository;
import com.kaivalam.backend.common.exception.GlobalExceptionHandler;
import com.kaivalam.backend.config.AppProperties;
import com.kaivalam.backend.config.CorsConfig;
import com.kaivalam.backend.payment.controller.PaymentController;
import com.kaivalam.backend.payment.service.PaymentService;
import com.kaivalam.backend.procurement.controller.ProcurementController;
import com.kaivalam.backend.procurement.repository.*;
import com.kaivalam.backend.procurement.service.ProcurementService;
import com.kaivalam.backend.supplier.repository.SupplierProfileRepository;
import com.kaivalam.backend.user.model.AccountStatus;
import com.kaivalam.backend.user.model.Role;
import com.kaivalam.backend.user.model.User;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Map;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {AdminController.class, PaymentController.class, ProcurementController.class})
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
class ErpControllerSecurityTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private JwtService jwtService;

    @MockitoBean private CustomUserDetailsService customUserDetailsService;
    @MockitoBean private RevokedTokenRepository revokedTokenRepository;
    @MockitoBean private AdminService adminService;
    @MockitoBean private ClusterRepository clusterRepository;
    @MockitoBean private AuditLogRepository auditLogRepository;
    @MockitoBean private PaymentService paymentService;
    @MockitoBean private ProcurementService procurementService;
    @MockitoBean private SupplierMaterialListingRepository listingRepository;
    @MockitoBean private ExternalSupplierQuoteRepository externalQuoteRepository;
    @MockitoBean private PurchaseRequestRepository purchaseRequestRepository;
    @MockitoBean private PurchaseOrderRepository purchaseOrderRepository;
    @MockitoBean private GoodsReceiptRepository goodsReceiptRepository;
    @MockitoBean private BulkProcurementGroupRepository bulkGroupRepository;
    @MockitoBean private SupplierProfileRepository supplierProfileRepository;

    private String tokenFor(String id, Role role) {
        User u = User.builder()
                .id(id).email(role.name().toLowerCase() + "@kaivalam.in")
                .phone("+919000000001").fullName(role.name())
                .passwordHash("h").role(role).status(AccountStatus.ACTIVE).build();
        UserPrincipal p = new UserPrincipal(u);
        when(customUserDetailsService.loadUserById(id)).thenReturn(p);
        return jwtService.generateAccessToken(p);
    }

    @Test
    void customerCannotAccessAdminDashboard() throws Exception {
        String token = tokenFor("c1", Role.CUSTOMER);
        mockMvc.perform(get("/api/v1/admin/dashboard").header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void artisanCannotDisbursePayments() throws Exception {
        String token = tokenFor("a1", Role.ARTISAN);
        mockMvc.perform(post("/api/v1/payments/pay-1/payout")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"payAmount\": 100}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void supplierCannotConfirmGoodsReceipt() throws Exception {
        String token = tokenFor("s1", Role.SUPPLIER);
        mockMvc.perform(post("/api/v1/goods-receipts")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"purchaseOrderId\":\"po-1\",\"receivedQty\":5,\"acceptedQty\":5,\"rejectedQty\":0}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminCanAccessAdminDashboard() throws Exception {
        String token = tokenFor("adm1", Role.ADMIN);
        when(adminService.getDashboardMetrics()).thenReturn(Map.of("totalArtisans", 6L, "totalOrders", 3L));

        mockMvc.perform(get("/api/v1/admin/dashboard").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.totalArtisans").value(6));
    }
}
