package com.kaivalam.backend.quality;

import com.kaivalam.backend.artisan.model.ArtisanProfile;
import com.kaivalam.backend.artisan.repository.ArtisanProfileRepository;
import com.kaivalam.backend.audit.service.AuditService;
import com.kaivalam.backend.common.exception.BadRequestException;
import com.kaivalam.backend.common.exception.ConflictException;
import com.kaivalam.backend.inventory.model.InventoryItem;
import com.kaivalam.backend.inventory.repository.InventoryItemRepository;
import com.kaivalam.backend.inventory.repository.InventoryTransactionRepository;
import com.kaivalam.backend.notification.service.NotificationService;
import com.kaivalam.backend.order.repository.OrderRepository;
import com.kaivalam.backend.payment.model.ArtisanPayment;
import com.kaivalam.backend.payment.repository.ArtisanPaymentRepository;
import com.kaivalam.backend.payment.repository.PaymentRecordRepository;
import com.kaivalam.backend.payment.service.PaymentService;
import com.kaivalam.backend.product.model.Product;
import com.kaivalam.backend.product.repository.ProductRepository;
import com.kaivalam.backend.production.model.ProductionPlan;
import com.kaivalam.backend.production.model.ProductionTask;
import com.kaivalam.backend.production.repository.ProductionPlanRepository;
import com.kaivalam.backend.production.repository.ProductionTaskRepository;
import com.kaivalam.backend.production.repository.ProductionUpdateRepository;
import com.kaivalam.backend.production.service.ProductionService;
import com.kaivalam.backend.quality.model.QualityInspection;
import com.kaivalam.backend.quality.model.ReworkTask;
import com.kaivalam.backend.quality.repository.QualityInspectionRepository;
import com.kaivalam.backend.quality.repository.ReworkTaskRepository;
import com.kaivalam.backend.quality.service.QualityService;
import com.kaivalam.backend.security.UserPrincipal;
import com.kaivalam.backend.user.model.AccountStatus;
import com.kaivalam.backend.user.model.Role;
import com.kaivalam.backend.user.model.User;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductionQualityPaymentServiceTest {

    @Mock private QualityInspectionRepository inspectionRepository;
    @Mock private ReworkTaskRepository reworkTaskRepository;
    @Mock private ProductionPlanRepository planRepository;
    @Mock private ProductionTaskRepository taskRepository;
    @Mock private ProductionUpdateRepository updateRepository;
    @Mock private ArtisanProfileRepository artisanRepository;
    @Mock private ProductRepository productRepository;
    @Mock private InventoryItemRepository inventoryItemRepository;
    @Mock private InventoryTransactionRepository transactionRepository;
    @Mock private ArtisanPaymentRepository artisanPaymentRepository;
    @Mock private PaymentRecordRepository paymentRecordRepository;
    @Mock private OrderRepository orderRepository;
    @Mock private NotificationService notificationService;
    @Mock private AuditService auditService;

    private ProductionService productionService;
    private QualityService qualityService;
    private PaymentService paymentService;

    @BeforeEach
    void setUp() {
        productionService = new ProductionService(
                planRepository, taskRepository, updateRepository, productRepository,
                artisanRepository, inventoryItemRepository, transactionRepository,
                inspectionRepository, orderRepository, notificationService
        );
        qualityService = new QualityService(
                inspectionRepository, reworkTaskRepository, planRepository, taskRepository,
                artisanRepository, productRepository, inventoryItemRepository, transactionRepository,
                artisanPaymentRepository, orderRepository, notificationService, auditService
        );
        paymentService = new PaymentService(
                artisanPaymentRepository, paymentRecordRepository, artisanRepository, auditService
        );

        User admin = User.builder()
                .id("adm-1").email("admin@kaivalam.in").phone("+919000000000")
                .fullName("QC Admin").passwordHash("hash")
                .role(Role.ADMIN).status(AccountStatus.ACTIVE).build();
        UserPrincipal principal = new UserPrincipal(admin);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities())
        );
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void blocksBatchStartWhenMaterialsAreShort() {
        ProductionPlan plan = ProductionPlan.builder()
                .id("plan-1").batchCode("BAT-401").productId("prd-1")
                .productNameSnapshot("Woollen Flowers").requiredQty(100)
                .materialsReserved(false).status("WAITING_FOR_MATERIALS").build();
        Product product = Product.builder()
                .id("prd-1").name("Woollen Flowers")
                .bom(List.of(Product.BomLine.builder()
                        .materialId("mat-1").materialName("Woollen Thread").unit("kg").qtyPerUnit(0.1).build()))
                .build();
        InventoryItem inv = InventoryItem.builder()
                .id("inv-1").materialId("mat-1").availableQty(2.0).reservedQty(0.0).build();

        when(planRepository.findById("plan-1")).thenReturn(Optional.of(plan));
        when(productRepository.findById("prd-1")).thenReturn(Optional.of(product));
        when(inventoryItemRepository.findAll()).thenReturn(List.of(inv));

        assertThatThrownBy(() -> productionService.reserveAndStart("plan-1"))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("Insufficient Woollen Thread");
    }

    @Test
    void qualityInspectionCreatesReworkAndPaysStrictlyForAcceptedUnits() {
        QualityInspection pending = QualityInspection.builder()
                .id("qc-1").inspectionCode("QC-901").productionPlanId("plan-1").batchCode("BAT-401")
                .productionTaskId("tsk-1").productId("prd-1").productNameSnapshot("Silk Bangles")
                .artisanProfileId("art-1").artisanNameSnapshot("Meena Sundaram")
                .submittedQty(20).status("PENDING_INSPECTION").reworkAttempt(0).build();

        ProductionPlan plan = ProductionPlan.builder()
                .id("plan-1").batchCode("BAT-401").productId("prd-1")
                .requiredQty(20).approvedQty(0).status("PENDING_QUALITY_INSPECTION").build();
        ProductionTask task = ProductionTask.builder()
                .id("tsk-1").taskCode("TSK-701").artisanProfileId("art-1")
                .ratePerUnit(new BigDecimal("25.00")).assignedQty(20).build();
        ArtisanProfile artisan = ArtisanProfile.builder()
                .id("art-1").fullName("Meena Sundaram").paymentMethod("PIECE_RATE")
                .pieceRateDefault(new BigDecimal("25.00")).build();

        when(inspectionRepository.findById("qc-1")).thenReturn(Optional.of(pending));
        when(inspectionRepository.save(any(QualityInspection.class))).thenAnswer(i -> i.getArgument(0));
        when(planRepository.findById("plan-1")).thenReturn(Optional.of(plan));
        when(taskRepository.findById("tsk-1")).thenReturn(Optional.of(task));
        when(productRepository.findById("prd-1")).thenReturn(Optional.empty());
        when(artisanRepository.findById("art-1")).thenReturn(Optional.of(artisan));
        when(taskRepository.save(any(ProductionTask.class))).thenAnswer(i -> i.getArgument(0));
        when(reworkTaskRepository.save(any(ReworkTask.class))).thenAnswer(i -> i.getArgument(0));
        when(artisanPaymentRepository.findByQualityInspectionId("qc-1")).thenReturn(Optional.empty());

        QualityInspection result = qualityService.submitInspectionResult(
                "qc-1", 20, 16, 4,
                List.of(QualityInspection.DefectEntry.builder()
                        .category("Loose Thread Wrapping").qty(4).description("4 loose edges").build()),
                "4 units need re-wrapping", List.of(), LocalDate.now(), "REWORK_REQUIRED", null
        );

        assertThat(result.getStatus()).isEqualTo("PARTIALLY_PASSED");
        verify(reworkTaskRepository, times(1)).save(any(ReworkTask.class));

        ArgumentCaptor<ArtisanPayment> payCaptor = ArgumentCaptor.forClass(ArtisanPayment.class);
        verify(artisanPaymentRepository).save(payCaptor.capture());
        ArtisanPayment accrued = payCaptor.getValue();
        // Paid ONLY on 16 accepted units * 25 = 400.00 (4 rejected units excluded!)
        assertThat(accrued.getAcceptedQty()).isEqualTo(16);
        assertThat(accrued.getRejectedQtyExcluded()).isEqualTo(4);
        assertThat(accrued.getGrossEarnings()).isEqualByComparingTo("400.00");

        // Immutable history check: trying to re-inspect finalized qc-1 must fail
        assertThatThrownBy(() -> qualityService.submitInspectionResult(
                "qc-1", 20, 20, 0, List.of(), "Overwrite", List.of(), LocalDate.now(), "REWORK_REQUIRED", null
        )).isInstanceOf(ConflictException.class);
    }

    @Test
    void preventsDuplicateOrOverPayout() {
        ArtisanPayment paid = ArtisanPayment.builder()
                .id("pay-1").paymentCode("PAY-101").grossEarnings(new BigDecimal("400.00"))
                .advances(BigDecimal.ZERO).deductions(BigDecimal.ZERO)
                .paidAmount(new BigDecimal("400.00")).status("PAID").build();
        when(artisanPaymentRepository.findById("pay-1")).thenReturn(Optional.of(paid));

        assertThatThrownBy(() -> paymentService.recordPayout(
                "pay-1", new BigDecimal("100.00"), BigDecimal.ZERO, "BANK_TRANSFER", null
        )).isInstanceOf(ConflictException.class)
                .hasMessageContaining("Duplicate payout");
    }
}
