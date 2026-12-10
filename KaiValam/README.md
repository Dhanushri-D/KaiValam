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

1. Activate Spring Boot `prod` profile (`SPRING_PROFILES_ACTIVE=prod`), which sets `JWT_COOKIE_SECURE=true`, defaults `JWT_COOKIE_SAME_SITE=None` for cross-site hosting, disables stack traces in error responses, and disables Swagger UI unless explicitly enabled.
2. Provide strong `MONGODB_URI`, `JWT_SECRET` (>= 256 bits), and `CORS_ALLOWED_ORIGINS` (HTTPS origin of the deployed frontend).
3. Build artifacts:
   - Backend: `mvn clean package` (`target/backend-0.0.1-SNAPSHOT.jar`)
   - Frontend: `npm run build` (`dist/`)
4. For a **dedicated demo deployment only**, set `DEMO_SEED_ENABLED=true` and a strong `DEMO_SEED_PASSWORD` in the deployment secret manager, and point `MONGODB_URI` at a dedicated demo database. Production seeding is disabled by default; enabling it against a real customer database is not recommended.
5. Set the frontend build variable `VITE_API_BASE_URL` to the deployed API base URL. Bundled craft images under `frontend/public/images` are included with the frontend build. Configure `UPLOAD_DIR` as persistent backend storage if users will upload profile photos.

### Deploy this monorepo with Render + Vercel

Both services can be connected to the same GitHub repository (`Dhanushri-D/KaiValam.git`):

1. **Render backend:** Create a Web Service from the repository. Set the Root Directory to `KaiValam/backend`, Runtime to Docker, and Dockerfile path to `./Dockerfile`. The included Dockerfile builds the Spring Boot API. Use a paid Render instance with a persistent disk if profile-photo uploads must survive redeploys; mount it at `/var/data` and set `UPLOAD_DIR=/var/data/uploads`.
2. **Configure Render environment variables:** Set `SPRING_PROFILES_ACTIVE=prod`, `DEMO_SEED_ENABLED=true`, a strong unique `DEMO_SEED_PASSWORD`, `MONGODB_URI` for a dedicated demo database, `JWT_SECRET` (unique random secret), `JWT_COOKIE_SECURE=true`, `JWT_COOKIE_SAME_SITE=None`, and `UPLOAD_DIR=/var/data/uploads`. Do not set `SERVER_PORT`; the app reads Render's `PORT`. Add `FRONTEND_URL` and `CORS_ALLOWED_ORIGINS` after Vercel gives you its deployed domain. Whitelist Render's outbound IP addresses in MongoDB Atlas.
3. **Vercel frontend:** Import the same repository as a separate Vercel project. Set Root Directory to `KaiValam/frontend`, Framework Preset to Vite, Build Command to `npm run build`, Output Directory to `dist`, and Environment Variable `VITE_API_BASE_URL` to `https://<your-render-service>.onrender.com/api/v1`. The included `vercel.json` supports React Router deep links. Redeploy after setting the variable.
4. Copy the Vercel production URL into Render's `FRONTEND_URL` and `CORS_ALLOWED_ORIGINS` (exact origin, without a trailing slash), then redeploy the backend. The API returns the CSRF token in JSON and uses secure `SameSite=None` cookies for Vercel/Render cross-site requests. For reliable refresh-cookie behavior across browsers, use custom frontend/API hostnames under the same site, such as `app.example.com` and `api.example.com`; default Vercel and Render domains are cross-site and browser third-party-cookie restrictions can interfere with login persistence.
5. Confirm `https://<your-render-service>.onrender.com/actuator/health` is healthy, then test login, refresh after reloading the Vercel app, profile editing, and image uploads. Bundled craft images are served by Vercel; user-uploaded images are served by Render from the persistent disk.
