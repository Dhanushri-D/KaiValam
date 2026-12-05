# MongoDB Atlas Database Design (`kaivalam`)

**Atlas Project:** `isaiiProject`  
**Cluster:** `Cluster0`  
**Database Name:** `kaivalam`  
**ODM:** Spring Data MongoDB 5.2.0 (Spring Boot 4.2.0) + MongoDB Java Driver 5.13.0

---

## 1. Design Principles

1. **Normalized Entity Separation:** Independently managed entities (`users`, `artisanProfiles`, `supplierProfiles`, `customerProfiles`, `products`, `orders`, `materials`, `inventoryItems`, `productionPlans`, `qualityInspections`, `artisanPayments`, etc.) live in dedicated collections rather than one monolithic document.
2. **ObjectId References:** Cross-collection links use `ObjectId` references (`userId`, `artisanId`, `supplierId`, `customerId`, `productId`, `materialId`, `orderId`, `batchId`, `inspectionId`), plus human-readable business codes (`ORD-3001`, `PO-801`, `BAT-401`, `QC-901`, `PAY-101`) indexed uniquely for ERP workflows.
3. **Intentional Embedding vs. Referencing:**
   - **Embedded (bounded & owned):** Order status timeline events (`List<OrderTimelineEvent>`), Product BOM lines (`List<BomLine>`), Product variations (`List<String>`), Quality inspection defect breakdown (`List<DefectEntry>`), Bulk procurement participant confirmations (`List<BulkParticipant>`).
   - **Referenced:** Users ↔ Role Profiles, Products ↔ Categories & Artisans, Orders ↔ OrderItems & Customers, ProductionTasks ↔ ProductionPlans & Artisans, InventoryTransactions ↔ InventoryItems, ArtisanPayments ↔ QualityInspections.
4. **Historical Snapshots:** `orders` / `orderItems`, `purchaseOrders`, `goodsReceipts`, and `artisanPayments` store point-in-time snapshots (e.g., `productName`, `unitPrice`, `supplierName`, `ratePerUnit`) so later catalog price or profile edits do not corrupt historical accounting.
5. **Financial Precision:** All monetary amounts (`price`, `unitPrice`, `deliveryCharge`, `totalAmount`, `grossEarnings`, `paidAmount`, `advances`, `deductions`) use `Decimal128` (`BigDecimal` mapped to `FieldType.DECIMAL128` in Spring Data MongoDB).
6. **Auditing & Timestamps:** Every collection includes `createdAt` and `updatedAt` (`Instant`) managed via Spring Data MongoDB `@EnableMongoAuditing`.
7. **Media Storage:** Large binaries are never stored in MongoDB documents. Uploaded images are stored on the configured file/object storage service and only `imageUrl`, `fileId`, `mimeType`, and metadata are persisted in MongoDB.
8. **Multi-Document Transactions & Idempotency:** Multi-collection state transitions (e.g., Goods Receipt → Inventory increment + Stock Transaction + PO status + Production readiness re-evaluation; QC Approval → Inspection record + Rework task + BOM consumption + Artisan payment eligibility) run inside MongoDB transactions (`MongoTransactionManager` on Atlas replica set) with idempotency keys / unique guards (`inspectionId` unique on `artisanPayments` for QC-generated payouts, `idempotencyKey` on `goodsReceipts` and `paymentRecords`).

---

## 2. Collection Schemas, Relationships, and Indexes

### 2.1 Identity & Security Collections

#### `users`
- **Fields:**
  - `_id`: `ObjectId`
  - `email`: `String` (required, lowercase, trimmed)
  - `phone`: `String` (required)
  - `passwordHash`: `String` (BCrypt hash, never serialized in API responses)
  - `fullName`: `String` (required)
  - `role`: `Enum` (`ADMIN`, `ARTISAN`, `SUPPLIER`, `CUSTOMER`)
  - `status`: `Enum` (`ACTIVE`, `PENDING_VERIFICATION`, `SUSPENDED`)
  - `emailVerified`: `Boolean`
  - `profileImageUrl`: `String`
  - `preferredLanguage`: `String` (`en` | `ta`)
  - `lastLoginAt`: `Instant`
  - `createdAt`, `updatedAt`: `Instant`
- **Indexes:**
  - Unique: `{ email: 1 }`
  - Unique: `{ phone: 1 }`
  - Compound: `{ role: 1, status: 1 }`

#### `refreshTokens`
- **Fields:**
  - `_id`: `ObjectId`
  - `userId`: `ObjectId` (ref → `users`)
  - `tokenHash`: `String` (SHA-256 hash of opaque/JWT refresh token)
  - `familyId`: `String` (for refresh token rotation & reuse detection)
  - `expiresAt`: `Instant`
  - `revoked`: `Boolean`
  - `revokedAt`: `Instant`
  - `replacedByTokenHash`: `String`
  - `userAgent`: `String`
  - `ipAddress`: `String`
  - `createdAt`, `updatedAt`: `Instant`
- **Indexes:**
  - Unique: `{ tokenHash: 1 }`
  - Compound: `{ userId: 1, revoked: 1 }`
  - TTL Index: `{ expiresAt: 1 }` (`expireAfterSeconds: 0`)

#### `passwordResetTokens`
- **Fields:**
  - `_id`: `ObjectId`
  - `userId`: `ObjectId` (ref → `users`)
  - `tokenHash`: `String` (SHA-256 hash of single-use token)
  - `expiresAt`: `Instant`
  - `used`: `Boolean`
  - `usedAt`: `Instant`
  - `createdAt`, `updatedAt`: `Instant`
- **Indexes:**
  - Unique: `{ tokenHash: 1 }`
  - TTL Index: `{ expiresAt: 1 }` (`expireAfterSeconds: 0`)

---

### 2.2 Role Profile & Cluster Collections

#### `clusters`
- **Fields:** `_id` (`ObjectId`), `code` (`String`), `name` (`String`), `district` (`String`), `state` (`String`), `leadAdminUserId` (`ObjectId` → `users`), `description` (`String`), `active` (`Boolean`), `createdAt`, `updatedAt`.
- **Indexes:** Unique `{ code: 1 }`, `{ district: 1, state: 1 }`.

#### `clusterMemberships`
- **Fields:** `_id` (`ObjectId`), `clusterId` (`ObjectId` → `clusters`), `artisanProfileId` (`ObjectId` → `artisanProfiles`), `groupName` (`String`), `roleInCluster` (`String`), `joinedDate` (`LocalDate`), `status` (`ACTIVE` | `INACTIVE`), `createdAt`, `updatedAt`.
- **Indexes:** Unique compound `{ clusterId: 1, artisanProfileId: 1 }`.

#### `artisanProfiles`
- **Fields:**
  - `_id`: `ObjectId`
  - `userId`: `ObjectId` (ref → `users`, optional for seeded/admin-managed artisans before account claim)
  - `artisanCode`: `String` (e.g., `ART-01`)
  - `fullName`: `String`
  - `businessName`: `String`
  - `slug`: `String`
  - `storeUrl`: `String`
  - `category`: `String`
  - `skills`: `List<String>`
  - `experienceYears`: `Integer`
  - `address`, `village`, `district`, `state`: `String`
  - `clusterId`: `ObjectId` (ref → `clusters`)
  - `groupName`: `String`
  - `paymentMethod`: `Enum` (`PIECE_RATE`, `TASK_BASED`, `DAILY_WAGE`)
  - `pieceRateDefault`: `Decimal128`
  - `dailyWage`: `Decimal128`
  - `profileImageUrl`, `logoUrl`, `coverTheme`: `String`
  - `description`: `String`
  - `storeCategories`: `List<String>`
  - `verificationStatus`: `Enum` (`PENDING`, `VERIFIED`, `REJECTED`)
  - `isPublished`: `Boolean`
  - `rating`: `Double`, `reviewsCount`: `Integer`
  - `activeStatus`: `Enum` (`ACTIVE`, `INACTIVE`)
  - `createdAt`, `updatedAt`: `Instant`
- **Indexes:** Unique `{ artisanCode: 1 }`, Unique `{ slug: 1 }`, Unique sparse `{ userId: 1 }`, Compound `{ clusterId: 1, verificationStatus: 1, isPublished: 1 }`.

#### `supplierProfiles`
- **Fields:**
  - `_id`: `ObjectId`
  - `userId`: `ObjectId` (ref → `users`)
  - `supplierCode`: `String` (e.g., `SUP-A`)
  - `businessName`, `ownerName`: `String`
  - `email`, `phone`: `String`
  - `address`, `villageOrCity`, `district`, `state`: `String`
  - `materialCategories`: `List<String>`
  - `businessDescription`, `returnPolicy`: `String`
  - `logoUrl`: `String`
  - `verified`: `Boolean`
  - `reliabilityScore`: `Double`
  - `active`: `Boolean`
  - `createdAt`, `updatedAt`: `Instant`
- **Indexes:** Unique `{ supplierCode: 1 }`, Unique sparse `{ userId: 1 }`, Compound `{ verified: 1, active: 1 }`.

#### `customerProfiles`
- **Fields:**
  - `_id`: `ObjectId`
  - `userId`: `ObjectId` (ref → `users`)
  - `customerCode`: `String` (e.g., `CUST-01`)
  - `fullName`, `email`, `phone`: `String`
  - `deliveryAddress`, `city`, `district`, `state`: `String`
  - `profileImageUrl`: `String`
  - `ordersCount`: `Integer`
  - `totalSpent`: `Decimal128`
  - `createdAt`, `updatedAt`: `Instant`
- **Indexes:** Unique `{ customerCode: 1 }`, Unique sparse `{ userId: 1 }`, `{ email: 1 }`.

---

### 2.3 Catalog, Marketplace & Orders

#### `productCategories`
- **Fields:** `_id`, `name`, `slug`, `description`, `imageUrl`, `displayOrder`, `active`, `createdAt`, `updatedAt`.
- **Indexes:** Unique `{ slug: 1 }`, Unique `{ name: 1 }`.

#### `products`
- **Fields:**
  - `_id`: `ObjectId`
  - `productCode`: `String` (`PRD-101`)
  - `artisanProfileId`: `ObjectId` (ref → `artisanProfiles`)
  - `artisanCode`: `String`
  - `categoryId`: `ObjectId` (ref → `productCategories`)
  - `categoryName`: `String`
  - `name`, `description`: `String`
  - `price`: `Decimal128`
  - `stockQty`: `Integer`
  - `fulfillmentType`: `Enum` (`READY_TO_SHIP`, `MADE_TO_ORDER`)
  - `prepTimeDays`: `String`
  - `customizable`: `Boolean`
  - `variations`: `List<String>` (embedded, bounded)
  - `bom`: `List<BomLine>` (embedded: `materialId`, `materialCode`, `materialName`, `qtyPerUnit`, `unit`)
  - `workflowStages`: `List<String>` (embedded)
  - `imageUrl`: `String`
  - `isAvailable`: `Boolean`
  - `rating`: `Double`, `reviewsCount`: `Integer`
  - `createdAt`, `updatedAt`: `Instant`
- **Indexes:** Unique `{ productCode: 1 }`, Compound `{ artisanProfileId: 1, isAvailable: 1 }`, Compound `{ categoryName: 1, isAvailable: 1 }`, Text `{ name: "text", description: "text", categoryName: "text" }`.

#### `orders`
- **Fields:**
  - `_id`: `ObjectId`
  - `orderCode`: `String` (`ORD-3001`)
  - `customerProfileId`: `ObjectId` (ref → `customerProfiles`)
  - `customerUserId`: `ObjectId` (ref → `users`)
  - `customerNameSnapshot`, `customerPhoneSnapshot`, `shippingAddressSnapshot`: `String`
  - `assignedArtisanId`: `ObjectId` (ref → `artisanProfiles`)
  - `assignedGroup`: `String`
  - `totalAmount`: `Decimal128`
  - `deliveryFee`: `Decimal128`
  - `paymentMethod`: `String` (clearly labeled simulated unless a live gateway is configured)
  - `paymentStatus`: `Enum` (`PENDING`, `PAID_SIMULATED`, `REFUNDED`)
  - `status`: `Enum` (`NEW`, `CONFIRMED`, `MATERIALS_REQUIRED`, `WAITING_FOR_MATERIALS`, `IN_PROGRESS`, `PENDING_QUALITY_INSPECTION`, `REWORK_REQUIRED`, `QUALITY_APPROVED`, `READY_FOR_PACKAGING`, `READY_FOR_DELIVERY`, `DELIVERED`, `COMPLETED`, `CANCELLED`)
  - `orderDate`: `LocalDate`
  - `expectedDelivery`: `LocalDate`
  - `timeline`: `List<OrderTimelineEvent>` (embedded: `status`, `timestamp`, `note`, `updatedByUserId`)
  - `createdAt`, `updatedAt`: `Instant`
- **Indexes:** Unique `{ orderCode: 1 }`, Compound `{ customerUserId: 1, createdAt: -1 }`, Compound `{ assignedArtisanId: 1, status: 1 }`, `{ status: 1, expectedDelivery: 1 }`.

#### `orderItems`
- **Fields:**
  - `_id`: `ObjectId`
  - `orderId`: `ObjectId` (ref → `orders`)
  - `productId`: `ObjectId` (ref → `products`)
  - `productCode`, `productNameSnapshot`: `String`
  - `artisanProfileId`: `ObjectId` (ref → `artisanProfiles`)
  - `variation`: `String`
  - `quantity`: `Integer`
  - `unitPriceSnapshot`: `Decimal128`
  - `lineTotal`: `Decimal128`
  - `createdAt`, `updatedAt`: `Instant`
- **Indexes:** Compound `{ orderId: 1, productId: 1 }`, `{ artisanProfileId: 1 }`.

#### `reviews`
- **Fields:** `_id`, `productId` (`ObjectId` → `products`), `artisanProfileId` (`ObjectId` → `artisanProfiles`), `customerUserId` (`ObjectId` → `users`), `customerName`, `rating` (`1..5`), `comment`, `reviewDate`, `createdAt`, `updatedAt`.
- **Indexes:** Compound `{ productId: 1, createdAt: -1 }`, Compound `{ artisanProfileId: 1, createdAt: -1 }`.

#### `customOrderRequests`
- **Fields:** `_id`, `requestCode`, `customerUserId` (`ObjectId`), `customerName`, `customerContact`, `artisanProfileId` (`ObjectId`), `productId` (`ObjectId`, optional), `productName`, `requirements`, `budgetHint`, `referenceImageUrl`, `status` (`PENDING_QUOTE`, `QUOTED`, `ACCEPTED`, `REJECTED`, `CONVERTED_TO_ORDER`), `quotedPrice` (`Decimal128`), `prepTime`, `sellerNote`, `createdAt`, `updatedAt`.
- **Indexes:** Unique `{ requestCode: 1 }`, Compound `{ artisanProfileId: 1, status: 1 }`, `{ customerUserId: 1 }`.

---

### 2.4 Materials, Procurement & Inventory

#### `materials`
- **Fields:** `_id`, `materialCode` (`MAT-01`), `name`, `category`, `unit`, `minStockLevel` (`Double`), `storageLocation`, `avgPurchasePrice` (`Decimal128`), `preferredSupplierName`, `active`, `createdAt`, `updatedAt`.
- **Indexes:** Unique `{ materialCode: 1 }`, Unique `{ name: 1 }`.

#### `inventoryItems`
- **Fields:**
  - `_id`: `ObjectId`
  - `materialId`: `ObjectId` (ref → `materials`)
  - `materialCode`, `materialName`, `unit`: `String`
  - `availableQty`: `Double` (>= 0)
  - `reservedQty`: `Double` (>= 0)
  - `reorderLevel`: `Double` (>= 0)
  - `storageLocation`: `String`
  - `lastPurchaseDate`: `LocalDate`
  - `version`: `Long` (optimistic locking `@Version` to prevent lost stock updates)
  - `createdAt`, `updatedAt`: `Instant`
- **Indexes:** Unique `{ materialId: 1 }`, `{ materialCode: 1 }`.

#### `inventoryTransactions`
- **Fields:**
  - `_id`: `ObjectId`
  - `transactionCode`: `String` (`TXN-01`)
  - `inventoryItemId`: `ObjectId` (ref → `inventoryItems`)
  - `materialId`: `ObjectId` (ref → `materials`)
  - `type`: `Enum` (`GOODS_RECEIPT`, `BULK_RECEIPT`, `RESERVED`, `RELEASED`, `ISSUED_TO_PRODUCTION`, `CONSUMED`, `MATERIAL_RETURNED`, `AUTHORIZED_ADJUSTMENT`)
  - `quantityDelta`: `Double`
  - `reservedDelta`: `Double`
  - `balanceAfter`: `Double`
  - `referenceType`: `String` (`GOODS_RECEIPT` | `PRODUCTION_BATCH` | `MANUAL`)
  - `referenceCode`: `String`
  - `performedByUserId`: `ObjectId` (ref → `users`)
  - `note`: `String`
  - `idempotencyKey`: `String` (optional unique sparse)
  - `createdAt`, `updatedAt`: `Instant`
- **Indexes:** Unique `{ transactionCode: 1 }`, Unique sparse `{ idempotencyKey: 1 }`, Compound `{ materialId: 1, createdAt: -1 }`.

#### `supplierMaterialListings` (Registered Supplier Catalog)
- **Fields:** `_id`, `listingCode`, `supplierProfileId` (`ObjectId` → `supplierProfiles`), `materialId` (`ObjectId` → `materials`), `unitPrice` (`Decimal128`), `bulkPrice` (`Decimal128`), `bulkMinQty` (`Double`), `availableQty` (`Double`), `minOrderQty` (`Double`), `qualityGrade`, `deliveryCharge` (`Decimal128`), `deliveryDays` (`Integer`), `notes`, `active` (`Boolean`), `createdAt`, `updatedAt`.
- **Indexes:** Unique `{ listingCode: 1 }`, Unique compound `{ supplierProfileId: 1, materialId: 1 }`.

#### `supplierQuotes` (Quotation Snapshots for Comparison)
- **Fields:** `_id`, `quoteCode` (`QT-01`), `supplierProfileId` (`ObjectId`), `supplierName`, `materialId` (`ObjectId`), `materialName`, `unit`, `unitPrice` (`Decimal128`), `bulkPrice` (`Decimal128`), `bulkMinQty` (`Double`), `availableQty` (`Double`), `qualityGrade`, `deliveryCharge` (`Decimal128`), `deliveryDays` (`Integer`), `reliabilityScore` (`Double`), `validUntil` (`LocalDate`), `notes`, `createdAt`, `updatedAt`.
- **Indexes:** Unique `{ quoteCode: 1 }`, Compound `{ materialId: 1, unitPrice: 1 }`.

#### `externalSupplierQuotes` (Unregistered Local Suppliers — No Account Required)
- **Fields:** `_id`, `quoteCode` (`EXT-QT-01`), `supplierName`, `contactNumber`, `location`, `materialId` (`ObjectId` → `materials`), `materialName`, `unit`, `unitPrice` (`Decimal128`), `availableQty` (`Double`), `qualityGrade`, `deliveryCharge` (`Decimal128`), `expectedDeliveryDate` (`LocalDate`), `deliveryDays` (`Integer`), `notes`, `enteredByUserId` (`ObjectId` → `users`), `createdAt`, `updatedAt`.
- **Indexes:** Unique `{ quoteCode: 1 }`, Compound `{ materialId: 1, unitPrice: 1 }`.

#### `purchaseRequests`
- **Fields:** `_id`, `requestCode` (`MRP-101`), `orderId` (`ObjectId`, optional), `orderCode`, `productId` (`ObjectId`, optional), `productName`, `orderQty` (`Integer`), `lines` (`List<MrpLine>` embedded), `status` (`READY` | `SHORTAGE_DETECTED` | `PROCUREMENT_IN_PROGRESS` | `FULFILLED`), `createdByUserId` (`ObjectId`), `createdAt`, `updatedAt`.
- **Indexes:** Unique `{ requestCode: 1 }`, `{ orderId: 1 }`, `{ status: 1 }`.

#### `purchaseOrders`
- **Fields:**
  - `_id`: `ObjectId`
  - `poCode`: `String` (`PO-801`)
  - `materialId`: `ObjectId` (ref → `materials`)
  - `materialNameSnapshot`, `unit`: `String`
  - `supplierSourceType`: `Enum` (`REGISTERED`, `EXTERNAL`)
  - `supplierProfileId`: `ObjectId` (optional)
  - `externalQuoteId`: `ObjectId` (optional)
  - `supplierNameSnapshot`, `supplierContactSnapshot`: `String`
  - `orderedQty`, `receivedQty`, `acceptedQty`, `rejectedQty`: `Double`
  - `unitPrice`: `Decimal128`
  - `deliveryCharge`: `Decimal128`
  - `totalCost`: `Decimal128`
  - `orderDate`, `expectedDate`: `LocalDate`
  - `status`: `Enum` (`DRAFT`, `REQUESTED`, `SUPPLIER_ACCEPTED`, `PROCESSING`, `DISPATCHED`, `PARTIALLY_RECEIVED`, `RECEIVED`, `CANCELLED`)
  - `paymentStatus`: `Enum` (`PENDING`, `PAID`, `PARTIALLY_PAID`)
  - `createdByUserId`: `ObjectId`
  - `notes`: `String`
  - `createdAt`, `updatedAt`: `Instant`
- **Indexes:** Unique `{ poCode: 1 }`, Compound `{ supplierProfileId: 1, status: 1 }`, Compound `{ materialId: 1, status: 1 }`.

#### `goodsReceipts`
- **Fields:**
  - `_id`: `ObjectId`
  - `grnCode`: `String` (`GRN-501`)
  - `purchaseOrderId`: `ObjectId` (ref → `purchaseOrders`)
  - `poCode`: `String`
  - `materialId`: `ObjectId` (ref → `materials`)
  - `receivedQty`: `Double` (>= 0)
  - `acceptedQty`: `Double` (0 <= accepted <= received)
  - `rejectedQty`: `Double` (accepted + rejected == received)
  - `actualUnitPrice`: `Decimal128`
  - `invoiceRef`, `notes`: `String`
  - `verifiedByUserId`: `ObjectId` (ref → `users`)
  - `idempotencyKey`: `String`
  - `receivedAt`: `Instant`
  - `createdAt`, `updatedAt`: `Instant`
- **Indexes:** Unique `{ grnCode: 1 }`, Unique sparse `{ idempotencyKey: 1 }`, `{ purchaseOrderId: 1 }`.

---

### 2.5 Production, Quality Inspection & Rework

#### `productionPlans`
- **Fields:**
  - `_id`: `ObjectId`
  - `batchCode`: `String` (`BAT-401`)
  - `orderId`: `ObjectId` (ref → `orders`, optional)
  - `orderCode`: `String`
  - `productId`: `ObjectId` (ref → `products`)
  - `productNameSnapshot`: `String`
  - `requiredQty`, `approvedQty`, `rejectedQty`: `Integer`
  - `startDate`, `targetDate`: `LocalDate`
  - `materialsReserved`: `Boolean`
  - `priority`: `Enum` (`NORMAL`, `URGENT`)
  - `stages`: `List<String>`
  - `currentStageIndex`: `Integer`
  - `progressPct`: `Integer`
  - `assignedArtisanIds`: `List<ObjectId>`
  - `status`: `Enum` (`PLANNED`, `WAITING_FOR_MATERIALS`, `READY_FOR_PRODUCTION`, `IN_PROGRESS`, `WORK_COMPLETED`, `PENDING_QUALITY_INSPECTION`, `QUALITY_APPROVED`, `REWORK_REQUIRED`, `READY_FOR_PACKAGING`, `READY_FOR_DELIVERY`, `COMPLETED`, `REJECTED`)
  - `createdAt`, `updatedAt`: `Instant`
- **Indexes:** Unique `{ batchCode: 1 }`, Compound `{ status: 1, targetDate: 1 }`, `{ orderId: 1 }`.

#### `productionTasks`
- **Fields:**
  - `_id`: `ObjectId`
  - `taskCode`: `String` (`TSK-701`)
  - `productionPlanId`: `ObjectId` (ref → `productionPlans`)
  - `batchCode`: `String`
  - `orderId`: `ObjectId` (optional)
  - `artisanProfileId`: `ObjectId` (ref → `artisanProfiles`)
  - `productId`: `ObjectId`
  - `assignedQty`, `completedQty`, `acceptedQty`, `rejectedQty`: `Integer`
  - `ratePerUnit`: `Decimal128`
  - `dueDate`, `completionDate`: `LocalDate`
  - `isRework`: `Boolean`
  - `parentInspectionId`: `ObjectId` (optional)
  - `reworkAttempt`: `Integer`
  - `status`: `Enum` (`ASSIGNED`, `ACCEPTED`, `IN_PROGRESS`, `WORK_COMPLETED`, `PENDING_QUALITY_INSPECTION`, `REWORK_REQUIRED`, `COMPLETED`)
  - `createdAt`, `updatedAt`: `Instant`
- **Indexes:** Unique `{ taskCode: 1 }`, Compound `{ artisanProfileId: 1, status: 1 }`, `{ productionPlanId: 1 }`.

#### `productionUpdates`
- **Fields:** `_id`, `productionPlanId` (`ObjectId`), `productionTaskId` (`ObjectId`), `updatedByUserId` (`ObjectId`), `stageName`, `completedQtyDelta` (`Integer`), `notes`, `statusSnapshot`, `createdAt`, `updatedAt`.
- **Indexes:** Compound `{ productionPlanId: 1, createdAt: -1 }`.

#### `qualityInspections` (Immutable Historical Records — Never Overwritten)
- **Fields:**
  - `_id`: `ObjectId`
  - `inspectionCode`: `String` (`QC-901`)
  - `productionPlanId`: `ObjectId` (ref → `productionPlans`)
  - `productionTaskId`: `ObjectId` (ref → `productionTasks`)
  - `orderId`: `ObjectId` (optional)
  - `productId`: `ObjectId`
  - `artisanProfileId`: `ObjectId`
  - `inspectorUserId`: `ObjectId` (ref → `users`)
  - `submittedQty`: `Integer`
  - `inspectedQty`: `Integer` (`0 <= inspectedQty <= submittedQty`)
  - `passedQty`: `Integer` (`passedQty >= 0`)
  - `rejectedQty`: `Integer` (`rejectedQty >= 0`, `passedQty + rejectedQty == inspectedQty`)
  - `defects`: `List<DefectEntry>` (embedded: `category`, `qty`, `description`)
  - `defectCategory`: `String`
  - `remarks`: `String`
  - `evidenceImageUrls`: `List<String>`
  - `inspectionDate`: `LocalDate`
  - `status`: `Enum` (`PENDING_INSPECTION`, `QUALITY_APPROVED`, `PARTIALLY_PASSED`, `REWORK_REQUIRED`, `REJECTED`)
  - `isReworkSubmission`: `Boolean`
  - `parentInspectionId`: `ObjectId` (optional)
  - `reworkAttempt`: `Integer`
  - `createdAt`, `updatedAt`: `Instant`
- **Indexes:** Unique `{ inspectionCode: 1 }`, Compound `{ status: 1, inspectionDate: -1 }`, Compound `{ productionPlanId: 1, createdAt: -1 }`, `{ artisanProfileId: 1 }`.

#### `reworkTasks`
- **Fields:**
  - `_id`: `ObjectId`
  - `reworkCode`: `String` (`RWK-101`)
  - `productionPlanId`: `ObjectId` (ref → `productionPlans`)
  - `productionTaskId`: `ObjectId` (ref → `productionTasks`, newly created rework task)
  - `sourceInspectionId`: `ObjectId` (ref → `qualityInspections`)
  - `artisanProfileId`: `ObjectId` (ref → `artisanProfiles`)
  - `rejectedQty`: `Integer`
  - `defectCategory`, `defectDescription`, `inspectorRemarks`: `String`
  - `reworkAttempt`: `Integer`
  - `dueDate`: `LocalDate`
  - `status`: `Enum` (`OPEN`, `IN_PROGRESS`, `RESUBMITTED`, `CLOSED`)
  - `createdAt`, `updatedAt`: `Instant`
- **Indexes:** Unique `{ reworkCode: 1 }`, Compound `{ artisanProfileId: 1, status: 1 }`, Unique `{ sourceInspectionId: 1 }`.

---

### 2.6 HR, Attendance, Payments & Governance

#### `attendanceRecords`
- **Fields:**
  - `_id`: `ObjectId`
  - `artisanProfileId`: `ObjectId` (ref → `artisanProfiles`)
  - `attendanceDate`: `LocalDate`
  - `status`: `Enum` (`PRESENT`, `HALF_DAY`, `ABSENT`, `LEAVE`)
  - `checkInTime`, `checkOutTime`: `Instant` (optional)
  - `correctedByAdminUserId`: `ObjectId` (optional)
  - `correctionHistory`: `List<AttendanceCorrection>` (embedded audit trail: `previousStatus`, `newStatus`, `reason`, `correctedByUserId`, `correctedAt`)
  - `createdAt`, `updatedAt`: `Instant`
- **Indexes:** Unique compound `{ artisanProfileId: 1, attendanceDate: 1 }`, `{ attendanceDate: -1 }`.

#### `artisanPayments`
- **Fields:**
  - `_id`: `ObjectId`
  - `paymentCode`: `String` (`PAY-101`)
  - `artisanProfileId`: `ObjectId` (ref → `artisanProfiles`)
  - `productionPlanId`: `ObjectId` (optional)
  - `qualityInspectionId`: `ObjectId` (optional, enforces 1 payout accrual per inspection)
  - `paymentMethod`: `Enum` (`PIECE_RATE`, `TASK_BASED`, `DAILY_WAGE`)
  - `workCompletedLabel`: `String`
  - `acceptedQty`: `Integer` (strictly accepted units only — never rejected units)
  - `rejectedQtyExcluded`: `Integer`
  - `rate`: `Decimal128`
  - `grossEarnings`: `Decimal128` (`acceptedQty * rate`)
  - `advances`: `Decimal128`
  - `deductions`: `Decimal128`
  - `paidAmount`: `Decimal128`
  - `status`: `Enum` (`PENDING`, `APPROVED`, `PARTIALLY_PAID`, `PAID`)
  - `paymentDate`: `LocalDate`
  - `idempotencyKey`: `String`
  - `createdAt`, `updatedAt`: `Instant`
- **Indexes:** Unique `{ paymentCode: 1 }`, Unique sparse `{ qualityInspectionId: 1 }`, Unique sparse `{ idempotencyKey: 1 }`, Compound `{ artisanProfileId: 1, status: 1 }`.

#### `paymentRecords` (Disbursement Ledger & Customer Checkout Records)
- **Fields:** `_id`, `referenceCode`, `category` (`ARTISAN_PAYOUT` | `ORDER_PAYMENT_SIMULATED` | `SUPPLIER_SETTLEMENT`), `targetEntityId` (`ObjectId`), `amount` (`Decimal128`), `mode`, `status`, `notes`, `recordedByUserId` (`ObjectId`), `idempotencyKey`, `createdAt`, `updatedAt`.
- **Indexes:** Unique `{ referenceCode: 1 }`, Unique sparse `{ idempotencyKey: 1 }`, `{ targetEntityId: 1 }`.

#### `notifications`
- **Fields:** `_id`, `recipientUserId` (`ObjectId`, optional for role-broadcast), `targetRole` (`ADMIN` | `ARTISAN` | `SUPPLIER` | `CUSTOMER`), `title`, `message`, `targetRoute`, `read` (`Boolean`), `createdAt`, `updatedAt`.
- **Indexes:** Compound `{ recipientUserId: 1, read: 1, createdAt: -1 }`, Compound `{ targetRole: 1, read: 1, createdAt: -1 }`.

#### `auditLogs`
- **Fields:** `_id`, `actorUserId` (`ObjectId`), `actorRole`, `action`, `entityType`, `entityId`, `details`, `ipAddress`, `createdAt`.
- **Indexes:** Compound `{ entityType: 1, entityId: 1, createdAt: -1 }`, Compound `{ actorUserId: 1, createdAt: -1 }`.

---

## 3. Validation & Business Constraints Summary

- **No Inventory Before Goods Receipt:** `purchaseOrders` creation never mutates `inventoryItems.availableQty`. Only `confirmGoodsReceipt` increments `availableQty` by `acceptedQty` (never `rejectedQty`).
- **No Negative Stock:** `availableQty - reservedQty >= 0` enforced in `InventoryService` unless an explicit `AUTHORIZED_ADJUSTMENT` by `ROLE_ADMIN` is recorded with audit reason.
- **QC Quantity Invariant:** `passedQty >= 0`, `rejectedQty >= 0`, `inspectedQty > 0`, `passedQty + rejectedQty == inspectedQty`, and `inspectedQty <= submittedQty`.
- **Immutable Inspection History:** Resubmitted rework creates a brand-new `qualityInspections` document linked via `parentInspectionId`, never overwriting prior records.
- **Artisan Wage Integrity:** `artisanPayments.grossEarnings` is derived solely from `acceptedQty * rate`; `qualityInspectionId` has a unique sparse index preventing duplicate wage generation for the same inspection.
