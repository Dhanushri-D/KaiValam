# KaiValam Demo Data Setup & Seeding Guide

KaiValam provides an idempotent, development-only database seeding suite under `com.kaivalam.backend.config.seed` to populate realistic sample users, profiles, raw materials, handmade products, image metadata, orders, procurement workflows, production batches, quality inspections, rework tasks, artisan payments, attendance, notifications, and reviews in MongoDB Atlas (`kaivalam` database).

---

## 1. Security & Environment Restrictions

- **Development only:** Demo seeding is controlled by `app.demo.seed.enabled` (`DEMO_SEED_ENABLED`).
  - Enabled by default in `application-dev.properties`.
  - **Hard-disabled (`false`)** in `application-prod.properties`.
- **Dev reset guard:** `DevDemoController` (`POST /api/v1/dev/demo/seed` and `POST /api/v1/dev/demo/reset`) is annotated with `@Profile("dev")` and `@PreAuthorize("hasRole('ADMIN')")` so demo reset endpoints do **not** exist in production builds.
- **BCrypt password hashing:** All demo user passwords are hashed using `PasswordEncoder` (`BCryptPasswordEncoder(12)`) before saving to `users`.
- **Never use demo credentials in production.**

---

## 2. Demo Accounts (Development Only)

Unless overridden with `DEMO_SEED_PASSWORD` in `.env`, the development seeder assigns the documented dev password:

- **Demo Password:** `KaiValam@Demo123`

| Role | Demo Email | Display Name | Notes |
| --- | --- | --- | --- |
| `ADMIN` | `admin.demo@kaivalam.test` | KaiValam Demo Admin | Cluster operations, QC, procurement approvals, payouts |
| `ARTISAN` | `artisan.demo@kaivalam.test` | Meena Sundaram | Silk Thread Bangles & Pottery (Coimbatore) |
| `ARTISAN` | `kavitha.artisan@kaivalam.test` | Kavitha Murugan | Handmade Baskets (Pollachi) |
| `ARTISAN` | `priya.artisan@kaivalam.test` | Priya Karthikeyan | Aari Embroidery & Crochet (Tiruppur) |
| `SUPPLIER` | `supplier.demo@kaivalam.test` | Kovai Yarn & Silk Depot | Registered yarn, wool, packaging supplier |
| `SUPPLIER` | `madurai.beads@kaivalam.test` | Madurai Zari & Bead House | Registered zari, beads, embroidery cloth supplier |
| `CUSTOMER` | `customer.demo@kaivalam.test` | Ananya Krishnan | Customer marketplace buyer (Chennai) |
| `CUSTOMER` | `karthik.buyer@kaivalam.test` | Karthik Subramanian | Customer marketplace buyer (Madurai) |

---

## 3. Seeded Business Data & Image Metadata Relationships

All seeded records use deterministic codes (`ART-DEMO-*`, `SUP-DEMO-*`, `MAT-SEED-*`, `PRD-SEED-*`, `ORD-SEED-*`, `PO-SEED-*`, `BATCH-SEED-*`, `QC-SEED-*`, `PAY-SEED-*`) so repeated runs are idempotent and never create duplicate records:

1. **`DemoUserSeeder`**: Provisions the cluster (`CLU-TN-KAI-01`), demo users across all 4 roles, artisan/supplier/customer profiles, and linked `ARTISAN` / `SUPPLIER` / `CUSTOMER` entries in `imageMetadata`.
2. **`DemoSupplierSeeder`**: Seeds 7 raw materials (silk thread cones, cotton Aari cloth, kundan/glass beads, woollen yarn skeins, golden zari kits, brass jewellery clasps, kraft packaging boxes), registered `SupplierMaterialListing` & `SupplierQuote` records, `ExternalSupplierQuote` records for price comparison, and `MATERIAL` records in `imageMetadata`.
3. **`DemoInventorySeeder`**: Initializes `InventoryItem` stock/reserve/reorder balances and idempotent `STOCK_IN` `InventoryTransaction` audit entries.
4. **`DemoProductSeeder`**: Seeds 7 `ProductCategory` records and 8 handmade craft `Product` items (thread bangles, bridal Aari blouse piece, crochet tote bag, wool flower bouquet, Lippan decorative wall plate, terracotta lotus jewellery set, Pollachi bamboo baskets, painted terracotta pottery) with BOM references and `CATEGORY` / `PRODUCT` records in `imageMetadata`.
5. **`DemoOrderSeeder`**: Seeds orders (`DELIVERED`, `IN_PRODUCTION`, `NEW`), MRP purchase requests, purchase orders + goods receipts (`acceptedQty=23, rejectedQty=2`), production plans/tasks/updates, quality inspections (`PASSED_PARTIAL` + linked `ReworkTask`, `PASSED`, `PENDING_INSPECTION`), artisan payments (`PAID`, `APPROVED`, `PENDING` computed strictly on accepted quantities), attendance records, reviews, and notifications.

---

## 4. Seeding & Safe Reset Commands

1. **Automatic idempotent seed on startup (dev profile):**
   ```powershell
   cd backend
   mvn spring-boot:run "-Dspring-boot.run.profiles=dev"
   ```
2. **Manual re-sync / dev reset (as Admin in `dev` profile only):**
   - Idempotent sync: `POST /api/v1/dev/demo/seed`
   - Dev transactional reset + re-seed: `POST /api/v1/dev/demo/reset`
