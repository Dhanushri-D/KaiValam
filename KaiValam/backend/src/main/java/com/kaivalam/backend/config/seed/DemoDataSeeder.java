package com.kaivalam.backend.config.seed;

import com.kaivalam.backend.config.AppProperties;
import com.kaivalam.backend.inventory.model.Material;
import com.kaivalam.backend.product.model.Product;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.util.Map;

@Slf4j
@Component
@Order(20)
@RequiredArgsConstructor
public class DemoDataSeeder implements ApplicationRunner {

    private final AppProperties appProperties;
    private final DemoUserSeeder demoUserSeeder;
    private final DemoSupplierSeeder demoSupplierSeeder;
    private final DemoInventorySeeder demoInventorySeeder;
    private final DemoProductSeeder demoProductSeeder;
    private final DemoOrderSeeder demoOrderSeeder;

    @Override
    public void run(ApplicationArguments args) {
        if (!appProperties.getDemo().getSeed().isEnabled()) {
            log.debug("Demo data seeding disabled (app.demo.seed.enabled=false).");
            return;
        }
        String demoPassword = appProperties.getDemo().getSeed().getPassword();
        if (appProperties.getDemo().getSeed().isRequirePassword()
                && (demoPassword == null
                || !demoPassword.matches("^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^a-zA-Z0-9\\s]).{12,72}$"))) {
            throw new IllegalStateException(
                    "DEMO_SEED_PASSWORD must be 12-72 characters and include uppercase, lowercase, a number, and a special character."
            );
        }
        seedAll();
    }

    public SeedSummary seedAll() {
        DemoUserSeeder.SeededUsersContext users = demoUserSeeder.seed();
        Map<String, Material> materials = demoSupplierSeeder.seed(users);
        demoInventorySeeder.seed(users, materials);
        Map<String, Product> products = demoProductSeeder.seed(users, materials);
        demoOrderSeeder.seed(users, materials, products);

        log.info("KaiValam idempotent demo seed complete: {} artisans, {} suppliers, {} materials, {} products",
                users.artisansByCode().size(),
                users.suppliersByCode().size(),
                materials.size(),
                products.size());

        return new SeedSummary(
                users.artisansByCode().size(),
                users.suppliersByCode().size(),
                users.customersByCode().size(),
                materials.size(),
                products.size()
        );
    }

    public record SeedSummary(int artisans, int suppliers, int customers, int materials, int products) {}
}
