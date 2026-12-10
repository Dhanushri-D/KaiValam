package com.kaivalam.backend.config.seed;

import com.kaivalam.backend.artisan.model.ArtisanProfile;
import com.kaivalam.backend.artisan.repository.ArtisanProfileRepository;
import com.kaivalam.backend.attendance.model.AttendanceRecord;
import com.kaivalam.backend.attendance.repository.AttendanceRecordRepository;
import com.kaivalam.backend.category.model.ProductCategory;
import com.kaivalam.backend.category.repository.ProductCategoryRepository;
import com.kaivalam.backend.cluster.model.Cluster;
import com.kaivalam.backend.cluster.model.ClusterMembership;
import com.kaivalam.backend.cluster.repository.ClusterMembershipRepository;
import com.kaivalam.backend.cluster.repository.ClusterRepository;
import com.kaivalam.backend.config.AppProperties;
import com.kaivalam.backend.customer.model.CustomerProfile;
import com.kaivalam.backend.customer.repository.CustomerProfileRepository;
import com.kaivalam.backend.image.model.ImageMetadata;
import com.kaivalam.backend.image.repository.ImageMetadataRepository;
import com.kaivalam.backend.image.service.ImageMetadataService;
import com.kaivalam.backend.inventory.model.InventoryItem;
import com.kaivalam.backend.inventory.model.InventoryTransaction;
import com.kaivalam.backend.inventory.model.Material;
import com.kaivalam.backend.inventory.repository.InventoryItemRepository;
import com.kaivalam.backend.inventory.repository.InventoryTransactionRepository;
import com.kaivalam.backend.inventory.repository.MaterialRepository;
import com.kaivalam.backend.notification.repository.NotificationRepository;
import com.kaivalam.backend.marketplace.repository.CustomOrderRequestRepository;
import com.kaivalam.backend.marketplace.model.CustomOrderRequest;
import com.kaivalam.backend.order.model.Order;
import com.kaivalam.backend.order.model.OrderItem;
import com.kaivalam.backend.order.repository.OrderItemRepository;
import com.kaivalam.backend.order.repository.OrderRepository;
import com.kaivalam.backend.payment.model.ArtisanPayment;
import com.kaivalam.backend.payment.model.PaymentRecord;
import com.kaivalam.backend.payment.repository.ArtisanPaymentRepository;
import com.kaivalam.backend.payment.repository.PaymentRecordRepository;
import com.kaivalam.backend.procurement.model.*;
import com.kaivalam.backend.procurement.repository.*;
import com.kaivalam.backend.product.model.Product;
import com.kaivalam.backend.product.repository.ProductRepository;
import com.kaivalam.backend.production.model.ProductionPlan;
import com.kaivalam.backend.production.model.ProductionTask;
import com.kaivalam.backend.production.repository.ProductionPlanRepository;
import com.kaivalam.backend.production.repository.ProductionTaskRepository;
import com.kaivalam.backend.production.repository.ProductionUpdateRepository;
import com.kaivalam.backend.quality.model.QualityInspection;
import com.kaivalam.backend.quality.model.ReworkTask;
import com.kaivalam.backend.quality.repository.QualityInspectionRepository;
import com.kaivalam.backend.quality.repository.ReworkTaskRepository;
import com.kaivalam.backend.review.repository.ReviewRepository;
import com.kaivalam.backend.supplier.model.SupplierProfile;
import com.kaivalam.backend.supplier.repository.SupplierProfileRepository;
import com.kaivalam.backend.user.model.Role;
import com.kaivalam.backend.user.model.User;
import com.kaivalam.backend.user.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class DemoDataSeederTest {

    @Test
    void requiresAStrongPasswordWhenProductionDemoSeedingIsEnabled() {
        AppProperties props = new AppProperties();
        props.getDemo().getSeed().setEnabled(true);
        props.getDemo().getSeed().setRequirePassword(true);
        props.getDemo().getSeed().setPassword("weak");
        DemoDataSeeder seeder = new DemoDataSeeder(props, null, null, null, null, null);

        assertThatThrownBy(() -> seeder.run(new DefaultApplicationArguments()))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("DEMO_SEED_PASSWORD");
    }

    @Test
    void seedsAllRolesWithHashedPasswordsAndIsIdempotentOnRepeatRun() {
        AppProperties props = new AppProperties();
        props.getDemo().getSeed().setEnabled(true);
        PasswordEncoder encoder = new BCryptPasswordEncoder(4);

        Map<String, User> users = new LinkedHashMap<>();
        Map<String, Cluster> clusters = new LinkedHashMap<>();
        Map<String, ArtisanProfile> artisans = new LinkedHashMap<>();
        Map<String, SupplierProfile> suppliers = new LinkedHashMap<>();
        Map<String, CustomerProfile> customers = new LinkedHashMap<>();
        Map<String, Material> materials = new LinkedHashMap<>();
        Map<String, ProductCategory> categories = new LinkedHashMap<>();
        Map<String, Product> products = new LinkedHashMap<>();
        Map<String, ImageMetadata> images = new LinkedHashMap<>();
        AtomicInteger seq = new AtomicInteger(1);

        UserRepository userRepo = mock(UserRepository.class);
        when(userRepo.findByEmail(any())).thenAnswer(inv -> Optional.ofNullable(users.get(inv.<String>getArgument(0))));
        when(userRepo.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            if (u.getId() == null) u.setId("u-" + seq.getAndIncrement());
            users.put(u.getEmail(), u);
            return u;
        });

        ClusterRepository clusterRepo = mock(ClusterRepository.class);
        when(clusterRepo.findByCode(any())).thenAnswer(inv -> Optional.ofNullable(clusters.get(inv.<String>getArgument(0))));
        when(clusterRepo.save(any(Cluster.class))).thenAnswer(inv -> {
            Cluster c = inv.getArgument(0);
            if (c.getId() == null) c.setId("clu-" + seq.getAndIncrement());
            clusters.put(c.getCode(), c);
            return c;
        });

        ArtisanProfileRepository artRepo = mock(ArtisanProfileRepository.class);
        when(artRepo.findByArtisanCode(any())).thenAnswer(inv -> Optional.ofNullable(artisans.get(inv.<String>getArgument(0))));
        when(artRepo.findByUserId(any())).thenReturn(Optional.empty());
        when(artRepo.save(any(ArtisanProfile.class))).thenAnswer(inv -> {
            ArtisanProfile a = inv.getArgument(0);
            if (a.getId() == null) a.setId("art-" + seq.getAndIncrement());
            artisans.put(a.getArtisanCode(), a);
            return a;
        });

        SupplierProfileRepository supRepo = mock(SupplierProfileRepository.class);
        when(supRepo.findBySupplierCode(any())).thenAnswer(inv -> Optional.ofNullable(suppliers.get(inv.<String>getArgument(0))));
        when(supRepo.findByUserId(any())).thenReturn(Optional.empty());
        when(supRepo.save(any(SupplierProfile.class))).thenAnswer(inv -> {
            SupplierProfile s = inv.getArgument(0);
            if (s.getId() == null) s.setId("sup-" + seq.getAndIncrement());
            suppliers.put(s.getSupplierCode(), s);
            return s;
        });

        CustomerProfileRepository custRepo = mock(CustomerProfileRepository.class);
        when(custRepo.findByUserId(any())).thenAnswer(inv -> Optional.ofNullable(customers.get(inv.<String>getArgument(0))));
        when(custRepo.save(any(CustomerProfile.class))).thenAnswer(inv -> {
            CustomerProfile c = inv.getArgument(0);
            if (c.getId() == null) c.setId("cust-" + seq.getAndIncrement());
            customers.put(c.getUserId(), c);
            return c;
        });

        ClusterMembershipRepository memRepo = mock(ClusterMembershipRepository.class);
        ImageMetadataRepository imgRepo = mock(ImageMetadataRepository.class);
        when(imgRepo.save(any(ImageMetadata.class))).thenAnswer(inv -> {
            ImageMetadata m = inv.getArgument(0);
            if (m.getId() == null) m.setId("img-" + seq.getAndIncrement());
            images.put(m.getEntityType() + ":" + m.getEntityId(), m);
            return m;
        });

        MaterialRepository matRepo = mock(MaterialRepository.class);
        when(matRepo.findByMaterialCode(any())).thenAnswer(inv -> Optional.ofNullable(materials.get(inv.<String>getArgument(0))));
        when(matRepo.save(any(Material.class))).thenAnswer(inv -> {
            Material m = inv.getArgument(0);
            if (m.getId() == null) m.setId("mat-" + seq.getAndIncrement());
            materials.put(m.getMaterialCode(), m);
            return m;
        });

        ProductCategoryRepository catRepo = mock(ProductCategoryRepository.class);
        when(catRepo.findByNameIgnoreCase(any())).thenAnswer(inv -> Optional.ofNullable(categories.get(inv.<String>getArgument(0).toLowerCase())));
        when(catRepo.save(any(ProductCategory.class))).thenAnswer(inv -> {
            ProductCategory c = inv.getArgument(0);
            if (c.getId() == null) c.setId("cat-" + seq.getAndIncrement());
            categories.put(c.getName().toLowerCase(), c);
            return c;
        });

        ProductRepository prodRepo = mock(ProductRepository.class);
        when(prodRepo.findByProductCode(any())).thenAnswer(inv -> Optional.ofNullable(products.get(inv.<String>getArgument(0))));
        when(prodRepo.save(any(Product.class))).thenAnswer(inv -> {
            Product p = inv.getArgument(0);
            if (p.getId() == null) p.setId("prd-" + seq.getAndIncrement());
            products.put(p.getProductCode(), p);
            return p;
        });

        OrderRepository ordRepo = mock(OrderRepository.class);
        Map<String, Order> orders = new LinkedHashMap<>();
        when(ordRepo.findByOrderCode(any())).thenAnswer(inv -> Optional.ofNullable(orders.get(inv.<String>getArgument(0))));
        when(ordRepo.save(any(Order.class))).thenAnswer(inv -> {
            Order o = inv.getArgument(0);
            if (o.getId() == null) o.setId("ord-" + seq.getAndIncrement());
            orders.put(o.getOrderCode(), o);
            return o;
        });

        PurchaseOrderRepository poRepo = mock(PurchaseOrderRepository.class);
        when(poRepo.save(any(PurchaseOrder.class))).thenAnswer(inv -> {
            PurchaseOrder po = inv.getArgument(0);
            if (po.getId() == null) po.setId("po-" + seq.getAndIncrement());
            return po;
        });

        ProductionPlanRepository planRepo = mock(ProductionPlanRepository.class);
        when(planRepo.save(any(ProductionPlan.class))).thenAnswer(inv -> {
            ProductionPlan p = inv.getArgument(0);
            if (p.getId() == null) p.setId("batch-" + seq.getAndIncrement());
            return p;
        });

        ProductionTaskRepository taskRepo = mock(ProductionTaskRepository.class);
        when(taskRepo.save(any(ProductionTask.class))).thenAnswer(inv -> {
            ProductionTask t = inv.getArgument(0);
            if (t.getId() == null) t.setId("task-" + seq.getAndIncrement());
            return t;
        });

        QualityInspectionRepository qcRepo = mock(QualityInspectionRepository.class);
        when(qcRepo.save(any(QualityInspection.class))).thenAnswer(inv -> {
            QualityInspection q = inv.getArgument(0);
            if (q.getId() == null) q.setId("qc-" + seq.getAndIncrement());
            return q;
        });

        InventoryItemRepository invRepo = mock(InventoryItemRepository.class);
        when(invRepo.save(any(InventoryItem.class))).thenAnswer(inv -> {
            InventoryItem item = inv.getArgument(0);
            if (item.getId() == null) item.setId("inv-" + seq.getAndIncrement());
            return item;
        });

        ImageMetadataService imageService = new ImageMetadataService(
                imgRepo, prodRepo, catRepo, artRepo, supRepo, custRepo, userRepo, props
        );

        DemoUserSeeder userSeeder = new DemoUserSeeder(
                userRepo, artRepo, supRepo, custRepo, clusterRepo, memRepo, imageService, encoder, props
        );
        DemoSupplierSeeder supplierSeeder = new DemoSupplierSeeder(
                matRepo,
                mock(SupplierMaterialListingRepository.class),
                mock(SupplierQuoteRepository.class),
                mock(ExternalSupplierQuoteRepository.class),
                imageService
        );
        DemoInventorySeeder inventorySeeder = new DemoInventorySeeder(
                invRepo, mock(InventoryTransactionRepository.class)
        );
        DemoProductSeeder productSeeder = new DemoProductSeeder(catRepo, prodRepo, imageService);
        NotificationRepository notificationRepo = mock(NotificationRepository.class);
        CustomOrderRequestRepository customOrderRepo = mock(CustomOrderRequestRepository.class);
        BulkProcurementGroupRepository bulkGroupRepo = mock(BulkProcurementGroupRepository.class);
        PaymentRecordRepository paymentRecordRepo = mock(PaymentRecordRepository.class);
        DemoOrderSeeder orderSeeder = new DemoOrderSeeder(
                ordRepo,
                mock(OrderItemRepository.class),
                mock(PurchaseRequestRepository.class),
                poRepo,
                mock(GoodsReceiptRepository.class),
                planRepo,
                taskRepo,
                mock(ProductionUpdateRepository.class),
                qcRepo,
                mock(ReworkTaskRepository.class),
                mock(ArtisanPaymentRepository.class),
                mock(AttendanceRecordRepository.class),
                mock(ReviewRepository.class),
                notificationRepo,
                customOrderRepo,
                bulkGroupRepo,
                paymentRecordRepo
        );

        DemoDataSeeder seeder = new DemoDataSeeder(
                props, userSeeder, supplierSeeder, inventorySeeder, productSeeder, orderSeeder
        );

        DemoDataSeeder.SeedSummary first = seeder.seedAll();
        int userCountAfterFirst = users.size();
        int productCountAfterFirst = products.size();

        assertThat(first.artisans()).isEqualTo(5);
        assertThat(first.suppliers()).isEqualTo(5);
        assertThat(first.customers()).isEqualTo(5);
        assertThat(first.materials()).isEqualTo(7);
        assertThat(first.products()).isEqualTo(8);
        assertThat(orders).hasSize(5);
        verify(customOrderRepo, times(5)).save(any(CustomOrderRequest.class));
        verify(bulkGroupRepo, times(5)).save(any(BulkProcurementGroup.class));
        verify(paymentRecordRepo, times(5)).save(any(PaymentRecord.class));

        // Verify all 4 roles exist with BCrypt hashes
        assertThat(users.values()).extracting(User::getRole)
                .contains(Role.ADMIN, Role.ARTISAN, Role.SUPPLIER, Role.CUSTOMER);
        assertThat(users.values()).allSatisfy(u -> {
            assertThat(u.getPasswordHash()).startsWith("$2");
            assertThat(encoder.matches("KaiValam@Demo123", u.getPasswordHash())).isTrue();
        });
        assertThat(images).isNotEmpty();

        // Second run must be idempotent for users, artisans, suppliers, materials, categories, products
        seeder.seedAll();
        assertThat(users).hasSize(userCountAfterFirst);
        assertThat(products).hasSize(productCountAfterFirst);
    }
}
