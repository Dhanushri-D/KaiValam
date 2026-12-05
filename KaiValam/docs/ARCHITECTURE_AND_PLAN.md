# KaiValam — Project Analysis & Implementation Plan

## 1. Existing Project Inspection Summary

### 1.1 Backend (`d:\Prototype\backend`)
- **Framework:** Spring Boot `4.2.0` (`spring-boot-starter-parent`), Java `21`, Maven packaging `jar`, group `com.kaivalam`, artifact `backend`, base package `com.kaivalam.backend`.
- **Dependencies in `pom.xml`:** `spring-boot-starter-actuator`, `spring-boot-starter-data-mongodb`, `spring-boot-starter-security`, `spring-boot-starter-validation`, `spring-boot-starter-webmvc`, `spring-boot-devtools`, `lombok`, and corresponding Spring Boot 4.2.0 `-test` starters.
- **Current Code:** Only `BackendApplication.java`, `BackendApplicationTests.java`, and a 1-line `application.properties` (`spring.application.name=backend`). No domain models, repositories, services, controllers, security config, or JWT/auth logic exist yet.
- **Verification:** Verified `mvn compile` resolves Spring Boot 4.2.0 (`spring-data-mongodb 5.2.0`, `mongodb-driver-core 5.13.0`) and compiles with JDK 21.0.11.

### 1.2 Frontend (`d:\Prototype\frontend`)
- **Framework:** React `19.0.0`, Vite `7.3.8`, Tailwind CSS `4.0.9` (`@tailwindcss/vite`), `lucide-react`, `qrcode`.
- **Missing Libraries:** `react-router-dom` and `axios` are not yet installed.
- **Current Routing & State:** `App.jsx` renders one of four portals (`ClusterAdminPortal`, `ArtisanErpPortal`, `SupplierPortal`, `MarketplacePage`) via an unauthenticated `portalMode` switcher in `ErpContext.jsx`, backed exclusively by `erpMockData.js` / `mockData.js` and persisted in `localStorage` (`kaivalam_erp_v4`).
- **Existing Reusable Components & Visuals:** `PortalShell.jsx`, `Modal.jsx`, `StatusBadge.jsx`, `Charts.jsx` (SVG charts), `CraftVisuals.jsx` (category SVG artwork + avatar fallback), `QrCodeCard.jsx`, `SellerOnboardingModal.jsx`, `translations.js` (EN / Tamil).
- **Existing Views:**
  - Admin ERP: `ClusterDashboardView`, `OrdersCustomersView`, `ProcurementView` (MRP, Suppliers, Price Comparison, POs & GRN, Bulk Groups), `InventoryView`, `ProductionWorkflowView`, `QualityMonitoringView`, `ArtisanHrPaymentsView`, `ReportsAndAiView`.
  - Artisan: `ArtisanErpPortal`, `MyDigitalStoreView`, `SellerBusinessView`, `SellerDashboardView`, `SellerProductsView`, `SellerOrdersView`, `SellerCustomRequestsView`, `SellerAiAssistantView`.
  - Supplier: `SupplierPortal`.
  - Customer / Marketplace: `MarketplacePage`, `StorefrontPage`, `ProductDetailPage`, `ExhibitionsPage`.

---

## 2. Missing Functionality

1. **Public Website & Auth Flows:** Public landing page (Home, About, Features, Marketplace preview, Contact, Footer), Role-Selection ("Get Started") page, dedicated Artisan / Supplier / Customer signup pages, Sign-In page, Forgot/Reset Password pages, and React Router URL-based protected routes.
2. **Authentication & Security:** Spring Security 7 / Spring Boot 4.2.0 stateless JWT access tokens (in memory) + HttpOnly/SameSite refresh cookies with rotation & revocation, BCrypt password hashing, secure Admin provisioning (env-seeded initial admin, zero public admin signup), password reset tokens, auth rate limiting, CSRF/CORS policies, and resource ownership enforcement.
3. **MongoDB Atlas Persistence:** Spring Data MongoDB documents, repositories, Decimal128 financial fields, compound/unique indexes, auditing, and transactional workflows targeting `kaivalam` on `Cluster0`.
4. **Full REST API (`/api/v1/...`) & OpenAPI Docs:** Complete versioned endpoints, DTO contracts, Bean Validation, `@RestControllerAdvice` error handling, and Swagger/OpenAPI docs.
5. **Frontend-Backend Integration:** Centralized Axios client with refresh-token interceptor, `AuthContext`, replacing `localStorage` business state with real MongoDB-backed API calls, real image upload endpoint + reliable craft imagery with fallbacks.
6. **Automated Test Suites:** Backend JUnit 5 / MockMvc / Security / business-rule tests and frontend Vitest / React Testing Library tests.

---

## 3. Target Architecture & Implementation Phases

- **Phase 1:** Project inspection, MongoDB schema design (`docs/MONGODB_DATABASE_DESIGN.md`), architecture & plan (`docs/ARCHITECTURE_AND_PLAN.md`).
- **Phase 2:** Backend foundation — Spring Boot 4.2.0 config (`application.properties`, `dev`/`prod` profiles, `.env.example`), `common` DTOs & global exception handling, MongoDB auditing/Decimal128 config, Spring Security + JWT + HttpOnly refresh cookie + rate limiter + Admin bootstrapper, Auth endpoints (`/register/artisan`, `/register/supplier`, `/register/customer`, `/login`, `/refresh`, `/logout`, `/forgot-password`, `/reset-password`, `/me`), and backend auth/security tests.
- **Phase 3:** Frontend foundation & public auth UI — install `react-router-dom` & `axios`, centralized Axios API client, `AuthContext`, `ProtectedRoute`, centralized craft image asset registry, KaiValam Public Landing Page (header, hero, features, how it works, role benefits, marketplace preview, stories, live stats, contact, footer), Get Started Role Selection page, Artisan/Supplier/Customer signup forms, Sign-In, Forgot/Reset Password.
- **Phase 4:** Role-based dashboards & profile management — wire Admin, Artisan, Supplier, and Customer portals to authenticated `/api/v1` endpoints, remove unauthenticated demo role switcher, enforce URL guards.
- **Phase 5:** Core business modules — Categories, Products (with BOM), Customers, Orders, Marketplace checkout & reviews, Custom order requests, Suppliers (registered + external local quotes), Price comparison.
- **Phase 6:** ERP operations — Procurement (PR/PO), Goods Receipt (accepted-only inventory intake), Inventory transactions, Production plans & tasks (validated stage transitions), Quality inspection & immutable rework history, Attendance & corrections, Piece-rate/task/daily Artisan payments (accepted-qty only, duplicate-guarded).
- **Phase 7:** Advanced features — Reports & analytics API, rule-based AI Assistant backed by live MongoDB data (explicitly labeled rule-based), Notifications, secure Image Upload (`/api/v1/files`), Search & Pagination.
- **Phase 8:** QA & Documentation — comprehensive backend & frontend automated tests, OpenAPI/Swagger verification, security audit, `.env.example`, and complete `README.md`.
