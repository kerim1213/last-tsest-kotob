import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  mediumtext,
  timestamp,
  varchar,
  decimal,
  bigint,
} from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
  phone: varchar("phone", { length: 50 }),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Categories table — hierarchical (supports parent → child → grandchild)
export const categories = mysqlTable("categories", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  icon: varchar("icon", { length: 50 }).default("Package2").notNull(),
  imageUrl: varchar("imageUrl", { length: 500 }),
  parentId: int("parentId"), // null = root category
  isHidden: int("isHidden").default(0).notNull(), // 1 = hidden from storefront
  priceLocked: int("priceLocked").default(0).notNull(), // 1 = prices hidden until approved
  sortOrder: int("sortOrder").default(0).notNull(),
  seoTitle: varchar("seoTitle", { length: 255 }),
  seoDescription: text("seoDescription"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Category = typeof categories.$inferSelect;
export type InsertCategory = typeof categories.$inferInsert;

// Products table
export const products = mysqlTable("products", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  // Wholesale/Retail pricing
  wholesalePrice: decimal("wholesalePrice", { precision: 10, scale: 2 }),
  unitsPerCase: int("unitsPerCase").default(1), // عدد الوحدات في الطرد للجملة
  unitType: varchar("unitType", { length: 50 }).default("قطعة"), // نوع الوحدة (زجاجة، كغ، إلخ)
  category: varchar("category", { length: 100 }).notNull(), // legacy text field — kept for backward compat
  categoryId: int("categoryId"), // FK to categories.id (new hierarchical system)
  imageUrl: mediumtext("imageUrl"),
  stock: int("stock").default(100).notNull(),
  unit: varchar("unit", { length: 50 }).default("قطعة"),
  isActive: int("isActive").default(1).notNull(),
  isNew: int("isNew").default(0).notNull(), // شارة "جديد" على كرت المنتج
  discountPercent: int("discountPercent").default(0).notNull(), // retail discount 0-99%
  wholesaleDiscount: int("wholesaleDiscount").default(0).notNull(), // wholesale discount 0-99%
  weight: decimal("weight", { precision: 8, scale: 3 }), // الوزن بالكيلوغرام للفرز
  sortOrder: int("sortOrder").default(0).notNull(), // for drag-and-drop reordering
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Product = typeof products.$inferSelect;
export type InsertProduct = typeof products.$inferInsert;

// Orders table
export const orders = mysqlTable("orders", {
  id: int("id").autoincrement().primaryKey(),
  orderNumber: varchar("orderNumber", { length: 50 }).notNull().unique(),
  userId: int("userId"), // null for guest orders, set when user is logged in
  customerName: varchar("customerName", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 50 }).notNull(),
  address: text("address").notNull(),
  governorate: varchar("governorate", { length: 100 }), // المحافظة السورية
  shippingCompany: varchar("shippingCompany", { length: 100 }), // شركة الشحن
  paymentMethod: varchar("paymentMethod", { length: 100 }), // طريقة الدفع
  orderType: mysqlEnum("orderType", ["retail", "wholesale"]).default("retail").notNull(), // مفرق أو جملة
  notes: text("notes"),
  total: decimal("total", { precision: 10, scale: 2 }).notNull(),
  status: mysqlEnum("status", ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "returned"]).default("pending").notNull(),
  whatsappSent: int("whatsappSent").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Order = typeof orders.$inferSelect;
export type InsertOrder = typeof orders.$inferInsert;

// Order items table
export const orderItems = mysqlTable("order_items", {
  id: int("id").autoincrement().primaryKey(),
  orderId: int("orderId").notNull(),
  productId: int("productId").notNull(),
  productName: varchar("productName", { length: 255 }).notNull(),
  quantity: int("quantity").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
  orderType: mysqlEnum("orderType", ["retail", "wholesale"]).default("retail").notNull(),
});

export type OrderItem = typeof orderItems.$inferSelect;
export type InsertOrderItem = typeof orderItems.$inferInsert;

// Product images table (up to 7 images per product)
export const productImages = mysqlTable("product_images", {
  id: int("id").autoincrement().primaryKey(),
  productId: int("productId").notNull(),
  imageUrl: mediumtext("imageUrl").notNull(),
  sortOrder: int("sortOrder").default(0).notNull(), // 0 = primary
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ProductImage = typeof productImages.$inferSelect;
export type InsertProductImage = typeof productImages.$inferInsert;

// Search analytics table
export const searchLogs = mysqlTable("search_logs", {
  id: int("id").autoincrement().primaryKey(),
  keyword: varchar("keyword", { length: 255 }).notNull(),
  resultsCount: int("resultsCount").default(0).notNull(),
  userId: int("userId"), // null for guests
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type SearchLog = typeof searchLogs.$inferSelect;
export type InsertSearchLog = typeof searchLogs.$inferInsert;

// Product variants table — links products that are the same item in different sizes/types
export const productVariants = mysqlTable("product_variants", {
  id: int("id").autoincrement().primaryKey(),
  productId: int("productId").notNull(),       // the product that owns this variant group
  variantProductId: int("variantProductId").notNull(), // the linked product
  variantLabel: varchar("variantLabel", { length: 100 }).notNull(), // e.g. "الحجم", "اللون"
  variantValue: varchar("variantValue", { length: 100 }).notNull(), // e.g. "500 مل", "أحمر"
  sortOrder: int("sortOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ProductVariant = typeof productVariants.$inferSelect;
export type InsertProductVariant = typeof productVariants.$inferInsert;

// Staff table — employees added by admin with custom permissions
export const staff = mysqlTable("staff", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(), // references users.id
  displayName: varchar("displayName", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 50 }),
  isActive: int("isActive").default(1).notNull(),
  isNew: int("isNew").default(0).notNull(), // شارة "جديد" على كرت المنتج // 1 = active, 0 = disabled
  addedBy: int("addedBy").notNull(), // admin userId who added this staff
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Staff = typeof staff.$inferSelect;
export type InsertStaff = typeof staff.$inferInsert;

// Staff permissions table — granular permission per staff member
export const staffPermissions = mysqlTable("staff_permissions", {
  id: int("id").autoincrement().primaryKey(),
  staffId: int("staffId").notNull(), // references staff.id
  permission: varchar("permission", { length: 100 }).notNull(), // e.g. "products.view"
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type StaffPermission = typeof staffPermissions.$inferSelect;
export type InsertStaffPermission = typeof staffPermissions.$inferInsert;

// Staff pending emails — admin pre-registers an email with permissions;
// when that email logs in, they are automatically activated as staff
export const staffPendingEmails = mysqlTable("staff_pending_emails", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  displayName: varchar("displayName", { length: 255 }).notNull(),
  permissions: text("permissions").notNull(), // JSON array of permission keys, stored as JSON string
  addedBy: int("addedBy").notNull(), // admin userId
  activatedAt: timestamp("activatedAt"), // set when the user logs in and becomes staff
  activatedUserId: int("activatedUserId"), // the userId that claimed this entry
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type StaffPendingEmail = typeof staffPendingEmails.$inferSelect;
export type InsertStaffPendingEmail = typeof staffPendingEmails.$inferInsert;

// Store settings — global settings like store open/close
export const storeSettings = mysqlTable("store_settings", {
  id: int("id").autoincrement().primaryKey(),
  key: varchar("key", { length: 100 }).notNull().unique(),
  value: text("value").notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});
export type StoreSetting = typeof storeSettings.$inferSelect;

// Product sort order — for drag-and-drop reordering in admin
// sortOrder is added as a column to products table via migration

// Category attributes — dynamic filters per category
// type: 'select' (single choice), 'multiselect' (multiple), 'range' (numeric range), 'boolean'
export const categoryAttributes = mysqlTable("category_attributes", {
  id: int("id").autoincrement().primaryKey(),
  categoryId: int("categoryId").notNull(), // FK to categories.id
  name: varchar("name", { length: 100 }).notNull(), // e.g. "الحجم", "اللون", "المادة"
  slug: varchar("slug", { length: 120 }).notNull(), // e.g. "size", "color", "material"
  type: mysqlEnum("type", ["select", "multiselect", "range", "boolean"]).default("select").notNull(),
  unit: varchar("unit", { length: 30 }), // e.g. "مل", "كغ", "سم" (for range type)
  sortOrder: int("sortOrder").default(0).notNull(),
  isActive: int("isActive").default(1).notNull(),
  isNew: int("isNew").default(0).notNull(), // شارة "جديد" على كرت المنتج
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CategoryAttribute = typeof categoryAttributes.$inferSelect;
export type InsertCategoryAttribute = typeof categoryAttributes.$inferInsert;

// Product attribute values — stores the value of each attribute for each product
export const productAttributeValues = mysqlTable("product_attribute_values", {
  id: int("id").autoincrement().primaryKey(),
  productId: int("productId").notNull(), // FK to products.id
  attributeId: int("attributeId").notNull(), // FK to category_attributes.id
  value: varchar("value", { length: 500 }).notNull(), // stored as string; comma-separated for multiselect
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ProductAttributeValue = typeof productAttributeValues.$inferSelect;
export type InsertProductAttributeValue = typeof productAttributeValues.$inferInsert;

// Price approval requests — customers submit their info to request access to locked prices
export const priceApprovalRequests = mysqlTable("price_approval_requests", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId"), // null for guests (not logged in)
  fullName: varchar("fullName", { length: 255 }).notNull(),
  companyName: varchar("companyName", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 50 }).notNull(),
  city: varchar("city", { length: 100 }),
  businessType: varchar("businessType", { length: 100 }),
  notes: text("notes"),
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
  reviewedBy: int("reviewedBy"), // admin userId who reviewed
  reviewedAt: timestamp("reviewedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PriceApprovalRequest = typeof priceApprovalRequests.$inferSelect;
export type InsertPriceApprovalRequest = typeof priceApprovalRequests.$inferInsert;

// Price approvals — which categories a specific user has been approved to see prices for
export const priceApprovals = mysqlTable("price_approvals", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(), // references users.id — must be logged in to use
  categoryId: int("categoryId").notNull(), // references categories.id (null = all locked categories)
  requestId: int("requestId"), // references price_approval_requests.id (optional link)
  grantedBy: int("grantedBy").notNull(), // admin userId who granted
  isActive: int("isActive").default(1).notNull(),
  isNew: int("isNew").default(0).notNull(), // شارة "جديد" على كرت المنتج // 1 = active, 0 = revoked
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PriceApproval = typeof priceApprovals.$inferSelect;
export type InsertPriceApproval = typeof priceApprovals.$inferInsert;

// Section pages — each root category can have a dedicated landing page
export const sectionPages = mysqlTable("section_pages", {
  id: int("id").autoincrement().primaryKey(),
  categoryId: int("categoryId").notNull().unique(), // FK to categories.id (root category)
  pageTitle: varchar("pageTitle", { length: 255 }).notNull(), // display title (editable)
  slug: varchar("slug", { length: 120 }).notNull().unique(), // URL slug e.g. "chemicals"
  heroTitle: varchar("heroTitle", { length: 255 }), // hero section headline
  heroSubtitle: text("heroSubtitle"), // hero section subtext
  heroImageUrl: text("heroImageUrl"), // hero background image
  description: mediumtext("description"), // rich text body content
  isVisible: int("isVisible").default(1).notNull(), // 1 = visible, 0 = hidden
  seoTitle: varchar("seoTitle", { length: 255 }),
  seoDescription: text("seoDescription"),
  sortOrder: int("sortOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SectionPage = typeof sectionPages.$inferSelect;
export type InsertSectionPage = typeof sectionPages.$inferInsert;

// Blog posts — managed from admin panel
export const blogPosts = mysqlTable("blog_posts", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  excerpt: text("excerpt"), // short summary shown in listing
  content: mediumtext("content").notNull(), // full article body (markdown or HTML)
  coverImageUrl: text("coverImageUrl"),
  authorId: int("authorId"), // references users.id
  authorName: varchar("authorName", { length: 255 }), // cached display name
  status: mysqlEnum("status", ["draft", "published"]).default("draft").notNull(),
  publishedAt: timestamp("publishedAt"),
  seoTitle: varchar("seoTitle", { length: 255 }),
  seoDescription: text("seoDescription"),
  tags: varchar("tags", { length: 500 }), // comma-separated tags
  viewCount: int("viewCount").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type BlogPost = typeof blogPosts.$inferSelect;
export type InsertBlogPost = typeof blogPosts.$inferInsert;

// ===== Shipping Companies — managed from admin panel =====
export const shippingCompanies = mysqlTable("shipping_companies", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  isActive: int("isActive").default(1).notNull(),
  isNew: int("isNew").default(0).notNull(), // شارة "جديد" على كرت المنتج
  sortOrder: int("sortOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type ShippingCompany = typeof shippingCompanies.$inferSelect;
export type InsertShippingCompany = typeof shippingCompanies.$inferInsert;

// ===== Payment Companies (Transfer) — managed from admin panel =====
export const paymentCompanies = mysqlTable("payment_companies", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  isActive: int("isActive").default(1).notNull(),
  isNew: int("isNew").default(0).notNull(), // شارة "جديد" على كرت المنتج
  sortOrder: int("sortOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type PaymentCompany = typeof paymentCompanies.$inferSelect;
export type InsertPaymentCompany = typeof paymentCompanies.$inferInsert;

// ===== Site Content — CMS for editable page content =====
export const siteContent = mysqlTable("site_content", {
  id: int("id").autoincrement().primaryKey(),
  section: varchar("section", { length: 100 }).notNull(), // e.g. "hero", "about", "stats"
  key: varchar("key", { length: 100 }).notNull(),         // e.g. "title_before", "title_highlighted"
  value: text("value").notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type SiteContent = typeof siteContent.$inferSelect;
export type InsertSiteContent = typeof siteContent.$inferInsert;
