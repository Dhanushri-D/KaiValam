# KaiValam Demo Data Setup & Seeding Guide

KaiValam provides an idempotent development/demo database seeding suite under `com.kaivalam.backend.config.seed` to populate realistic sample users, profiles, raw materials, handmade products, image metadata, orders, procurement workflows, production batches, quality inspections, rework tasks, artisan payments, attendance, notifications, and reviews in MongoDB Atlas (`kaivalam` database).

---

## 1. Security & Environment Restrictions

- **Disabled by default in production:** Demo seeding is controlled by `app.demo.seed.enabled` (`DEMO_SEED_ENABLED`).
  - Enabled by default in `application-dev.properties`.
  - Disabled by default in `application-prod.properties`; set `DEMO_SEED_ENABLED=true` only for a dedicated demo environment and database.
  - Production startup fails if seeding is enabled without a strong `DEMO_SEED_PASSWORD` (12-72 characters, uppercase, lowercase, number, and special character); do not use the development fallback password in a deployed environment.
- **Dev reset guard:** `DevDemoController` (`POST /api/v1/dev/demo/seed` and `POST /api/v1/dev/demo/reset`) is annotated with `@Profile("dev")` and `@PreAuthorize("hasRole('ADMIN')")` so demo reset endpoints do **not** exist in production builds.
- **BCrypt password hashing:** All demo user passwords are hashed using `PasswordEncoder` (`BCryptPasswordEncoder(12)`) before saving to `users`.
- **Never use demo credentials with real production data or customers.**

---

## 2. Demo Accounts (Development or Dedicated Demo Deployment)

Unless overridden with `DEMO_SEED_PASSWORD` in `.env`, the development seeder assigns the documented dev password:

- **Demo Password:** `KaiValam@Demo123`

| Role | Demo Email | Display Name | Notes |
| --- | --- | --- | --- |
| `ADMIN` | `admin.demo@kaivalam.test` | KaiValam Demo Admin | Cluster operations, QC, procurement approvals, payouts |
| `ARTISAN` | `artisan.demo@kaivalam.test` | Meena Sundaram | Silk Thread Bangles & Pottery (Coimbatore) |
| `ARTISAN` | `kavitha.artisan@kaivalam.test` | Kavitha Murugan | Handmade Baskets (Pollachi) |
| `ARTISAN` | `priya.artisan@kaivalam.test` | Priya Karthikeyan | Aari Embroidery & Crochet (Tiruppur) |
| `ARTISAN` | `lakshmi.artisan@kaivalam.test` | Lakshmi Rajan | Terracotta pottery (Madurai) |
| `ARTISAN` | `revathi.artisan@kaivalam.test` | Revathi Selvam | Crochet and woollen crafts (Erode) |
| `SUPPLIER` | `supplier.demo@kaivalam.test` | Kovai Yarn & Silk Depot | Registered yarn, wool, packaging supplier |
| `SUPPLIER` | `madurai.beads@kaivalam.test` | Madurai Zari & Bead House | Registered zari, beads, embroidery cloth supplier |
| `SUPPLIER` | `thanjavur.clay@kaivalam.test` | Thanjavur Clay & Craft Supply | Clay and pottery supplies |
| `SUPPLIER` | `salem.naturalfibres@kaivalam.test` | Salem Natural Fibre Mart | Bamboo and natural fibre supplies |
| `SUPPLIER` | `tiruppur.textiles@kaivalam.test` | Tiruppur Textile & Zari House | Aari cloth and zari supplies |
| `CUSTOMER` | `customer.demo@kaivalam.test` | Ananya Krishnan | Customer marketplace buyer (Chennai) |
| `CUSTOMER` | `karthik.buyer@kaivalam.test` | Karthik Subramanian | Customer marketplace buyer (Madurai) |
| `CUSTOMER` | `divya.buyer@kaivalam.test` | Divya Narayanan | Customer marketplace buyer (Coimbatore) |
| `CUSTOMER` | `arun.buyer@kaivalam.test` | Arun Prakash | Customer marketplace buyer (Madurai) |
| `CUSTOMER` | `sowmya.buyer@kaivalam.test` | Sowmya Iyer | Customer marketplace buyer (Tiruchirappalli) |

---

## 3. Seeded Business Data & Image Metadata Relationships

All seeded records use deterministic codes (`ART-DEMO-*`, `SUP-DEMO-*`, `MAT-SEED-*`, `PRD-SEED-*`, `ORD-SEED-*`, `PO-SEED-*`, `BATCH-SEED-*`, `QC-SEED-*`, `PAY-SEED-*`) so repeated runs are idempotent and never create duplicate records:

1. **`DemoUserSeeder`**: Provisions the cluster (`CLU-TN-KAI-01`), demo users across all 4 roles, artisan/supplier/customer profiles, and linked `ARTISAN` / `SUPPLIER` / `CUSTOMER` entries in `imageMetadata`.
2. **`DemoSupplierSeeder`**: Seeds 7 raw materials (silk thread cones, cotton Aari cloth, kundan/glass beads, woollen yarn skeins, golden zari kits, brass jewellery clasps, kraft packaging boxes), registered `SupplierMaterialListing` & `SupplierQuote` records, `ExternalSupplierQuote` records for price comparison, and `MATERIAL` records in `imageMetadata`.
3. **`DemoInventorySeeder`**: Initializes `InventoryItem` stock/reserve/reorder balances and idempotent `STOCK_IN` `InventoryTransaction` audit entries.
4. **`DemoProductSeeder`**: Seeds 7 `ProductCategory` records and 8 handmade craft `Product` items (thread bangles, bridal Aari blouse piece, crochet tote bag, wool flower bouquet, Lippan decorative wall plate, terracotta lotus jewellery set, Pollachi bamboo baskets, painted terracotta pottery) with BOM references and `CATEGORY` / `PRODUCT` records in `imageMetadata`.
5. **`DemoOrderSeeder`**: Seeds orders (`DELIVERED`, `IN_PRODUCTION`, `NEW`), MRP purchase requests, purchase orders + goods receipts (`acceptedQty=23, rejectedQty=2`), production plans/tasks/updates, quality inspections (`PASSED_PARTIAL` + linked `ReworkTask`, `PASSED`, `PENDING_INSPECTION`), artisan payments (`PAID`, `APPROVED`, `PENDING` computed strictly on accepted quantities), attendance records, reviews, and notifications.

The development dataset maintains at least five linked records in each business-data collection, including custom-order requests, bulk procurement groups, and payment ledger entries. Security-token collections and audit logs are deliberately not populated with mock records. Product, profile, material, and reference images use local `/images/...` files shipped in `frontend/public/images`; these are included in the frontend build and deployment.

Signed-in users can open the account menu in the portal header and edit their role-specific registration profile, contact phone, and profile image. Email and password remain managed through account-security flows.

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

3. **Dedicated demo deployment (not a real customer/production database):**
   - Configure the backend with `SPRING_PROFILES_ACTIVE=prod`, `DEMO_SEED_ENABLED=true`, and a strong `DEMO_SEED_PASSWORD` stored in the host's secret manager.
   - Point `MONGODB_URI` at a dedicated demo database. The idempotent seed runs when the backend starts and does not clear unrelated records.
   - Build and deploy the frontend with `VITE_API_BASE_URL` set to the deployed API base URL. Craft images in `frontend/public/images` ship with the frontend build and need no external image host.
   - Set `UPLOAD_DIR` to persistent storage for profile photos uploaded after deployment. Without a persistent volume, uploaded files may be lost on redeploy; bundled `/images/...` assets remain available.
   - Newly created demo accounts share `DEMO_SEED_PASSWORD`. Existing accounts are not reset by rerunning the seeder; use the password-reset flow to rotate their passwords.
