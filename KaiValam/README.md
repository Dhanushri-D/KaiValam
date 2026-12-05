# KaiValam — Full-Stack Rural Artisan Cluster ERP & Marketplace

**Application & Brand Name:** `KaiValam` (`com.kaivalam.backend`)  
**Stack:** React 19 + Vite 7 + Tailwind CSS 4 + Spring Boot 4.2.0 + Java 21 + Spring Security 7 + MongoDB Atlas

---

## 1. Architecture Overview

```text
KaiValam/
├── frontend/                   # KaiValam React + Vite + Tailwind CSS SPA
│   ├── public/images/          # Authentic craft photography assets
│   ├── src/api/                # Axios client with Bearer + HttpOnly refresh + CSRF
│   ├── src/context/            # AuthContext (session) & ErpContext (REST-backed ERP state)
│   ├── src/pages/              # Landing, Get Started, Auth, Marketplace, Admin/Artisan/Supplier portals
│   └── src/test/               # Vitest + React Testing Library test suites
│
├── backend/                    # KaiValam Spring Boot 4.2.0 / Java 21 REST API
│   ├── src/main/java/com/kaivalam/backend/
│   │   ├── config/             # AppProperties, CorsConfig, MongoAuditingConfig, OpenApiConfig
│   │   ├── security/           # Spring Security 7, JWT (JJWT + Jackson 3), AuthRateLimiter
│   │   ├── common/             # ApiResponse, PageResponse, GlobalExceptionHandler, FileStorageService
│   │   ├── auth/               # Role registration, login, refresh rotation, logout, password reset
│   │   ├── user/               # User accounts & admin status management
│   │   ├── cluster/            # Artisan clusters & memberships
│   │   ├── artisan/            # Artisan profiles & digital storefronts
│   │   ├── supplier/           # Supplier profiles
│   │   ├── customer/           # Customer profiles
│   │   ├── category/           # Craft product categories
│   │   ├── product/            # Handmade products with embedded BOM & stages
│   │   ├── order/              # Customer/cluster orders, orderItems, automatic BOM/MRP check
│   │   ├── inventory/          # Materials, inventoryItems (@Version), immutable stock transactions
│   │   ├── procurement/        # Registered listings, external local quotes, price comparison, POs, GRN, bulk groups
│   │   ├── production/         # Production plans, task assignments, validated lifecycle transitions
│   │   ├── quality/            # Quality inspections (immutable history) & rework tasks
│   │   ├── attendance/         # Daily artisan attendance & admin correction audit log
│   │   ├── payment/            # Accepted-qty artisan payroll & duplicate-payout protection
│   │   ├── marketplace/        # Public overview & custom order requests
│   │   ├── review/             # Product & storefront reviews
│   │   ├── notification/       # Role & user alerts
│   │   ├── analytics/          # Reports & deterministic rule-based operational insights
│   │   └── audit/              # Security & ERP audit trail
│   └── src/test/               # JUnit 5, Mockito & WebMvc security tests
│
├── docs/
│   ├── ARCHITECTURE_AND_PLAN.md
│   └── MONGODB_DATABASE_DESIGN.md
├── .env.example
└── README.md
```

---

## 2. Security & Business Rules Enforced

1. **Role-Based Access Control (`ROLE_ADMIN`, `ROLE_ARTISAN`, `ROLE_SUPPLIER`, `ROLE_CUSTOMER`):**
   - Public registration exists **only** for `ARTISAN`, `SUPPLIER`, and `CUSTOMER` (`/api/v1/auth/register/{artisan|supplier|customer}`).
   - No public `ADMIN` registration endpoint exists. The initial Administrator is provisioned securely via environment variables (`ADMIN_SEED_ENABLED=true`, `INITIAL_ADMIN_EMAIL`, `INITIAL_ADMIN_PASSWORD`).
   - JWT access tokens stay in memory on the frontend; refresh tokens use `HttpOnly`, `SameSite` cookies with SHA-256 server-side storage, token rotation, and family-wide revocation on reuse detection.
   - Cookie-backed `/api/v1/auth/refresh` and `/api/v1/auth/logout` enforce CSRF protection (`X-XSRF-TOKEN`).
2. **Procurement & Inventory Integrity:**
   - Registered suppliers and unregistered external/local suppliers appear in the same `/api/v1/procurement/compare` comparison view sorted by total landed cost.
   - Creating a Purchase Order **never** increases usable inventory. Only verified `acceptedQty` from `POST /api/v1/goods-receipts` increments `inventoryItems.availableQty`.
3. **Production, Quality Inspection & Artisan Payroll:**
   - Production batches cannot start while BOM materials are short (`POST /api/v1/production/{id}/reserve-start`).
   - Quality inspections validate `passedQty + rejectedQty == inspectedQty <= submittedQty` and are immutable once recorded; resubmissions create new inspection records.
   - Artisan earnings are computed strictly from QC-accepted quantities (`passedQty * rate`), never from rejected units, with unique `qualityInspectionId` and `idempotencyKey` guards against duplicate payouts.

---

## 3. MongoDB Atlas Setup (`isaiiProject` / `Cluster0` / `kaivalam`)

1. Sign in to MongoDB Atlas project **`isaiiProject`** and select cluster **`Cluster0`**.
2. Create a database user with read/write access to database **`kaivalam`** and configure Network Access IP allowlisting for your server/workstation.
3. Copy `.env.example` to `.env` (never commit `.env`) and set `MONGODB_URI`, `JWT_SECRET`, and initial admin seed variables:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.<host>.mongodb.net/kaivalam?retryWrites=true&w=majority&appName=Cluster0
JWT_SECRET=<32+-character-random-secret>
ADMIN_SEED_ENABLED=true
INITIAL_ADMIN_EMAIL=admin@kaivalam.local
INITIAL_ADMIN_PASSWORD=<strong-admin-password>
```

See [MONGODB_DATABASE_DESIGN.md](docs/MONGODB_DATABASE_DESIGN.md) for all collection schemas, `ObjectId` references, `Decimal128` fields, and unique/compound/TTL indexes.

---

## 4. Local Setup & Running

### Backend (Java 21 + Maven + Spring Boot 4.2.0)

```powershell
cd d:\Prototype\backend
# Ensure JDK 21 is active and env vars from .env are exported
mvn test
mvn spring-boot:run
```

- API Base URL: `http://localhost:8080/api/v1`
- Health Check: `http://localhost:8080/actuator/health`
- Swagger / OpenAPI UI (dev profile): `http://localhost:8080/swagger-ui.html`

### Frontend (React 19 + Vite 7 + Tailwind CSS 4)

```powershell
cd d:\Prototype\frontend
copy .env.example .env
npm install
npm test
npm run dev
```

- Frontend URL: `http://localhost:5173`

---

## 5. Production Deployment Checklist

1. Activate Spring Boot `prod` profile (`SPRING_PROFILES_ACTIVE=prod`), which sets `JWT_COOKIE_SECURE=true`, `JWT_COOKIE_SAME_SITE=Strict`, disables stack traces in error responses, and disables Swagger UI unless explicitly enabled.
2. Provide strong `MONGODB_URI`, `JWT_SECRET` (>= 256 bits), and `CORS_ALLOWED_ORIGINS` (HTTPS origin of the deployed frontend).
3. Build artifacts:
   - Backend: `mvn clean package` (`target/backend-0.0.1-SNAPSHOT.jar`)
   - Frontend: `npm run build` (`dist/`)
