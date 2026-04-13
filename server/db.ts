import { eq, desc, and, sql, like, or, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { createPool } from "mysql2";
import { InsertUser, users, products, orders, orderItems, productImages, categories, searchLogs, productVariants, storeSettings, categoryAttributes, productAttributeValues, InsertProduct, InsertOrder, InsertOrderItem, InsertProductImage, InsertSearchLog, InsertProductVariant, InsertCategory, InsertCategoryAttribute, InsertProductAttributeValue, shippingCompanies, paymentCompanies, siteContent } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;
let _migrationDone = false;

async function runSafeMigrations(db: ReturnType<typeof drizzle>) {
  if (_migrationDone) return;
  _migrationDone = true;
  // Columns to add safely (MySQL doesn't support IF NOT EXISTS in ALTER TABLE)
  const columnsToAdd = [
    { table: 'products', column: 'sortOrder', definition: 'INT NOT NULL DEFAULT 0' },
    { table: 'categories', column: 'imageUrl', definition: 'VARCHAR(500) NULL' },
    { table: 'users', column: 'phone', definition: 'VARCHAR(50) NULL' },
  ];
  for (const { table, column, definition } of columnsToAdd) {
    try {
      await db.execute(sql.raw(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`));
      console.log(`[Migration] Added column ${column} to ${table}`);
    } catch (e: any) {
      // Error 1060 = Duplicate column (already exists) - safe to ignore
      if (e?.errno === 1060 || e?.code === 'ER_DUP_FIELDNAME' || String(e?.message || '').includes('Duplicate column')) {
        console.log(`[Migration] Column ${column} already exists in ${table}, skipping.`);
      } else {
        console.warn(`[Migration] Warning for ${table}.${column}:`, e?.message || e);
      }
    }
  }
  // Create shipping/payment companies tables if not exist
  const tablesToCreate = [
    {
      name: 'shipping_companies',
      ddl: 'CREATE TABLE IF NOT EXISTS `shipping_companies` (`id` int AUTO_INCREMENT NOT NULL, `name` varchar(100) NOT NULL, `isActive` int NOT NULL DEFAULT 1, `sortOrder` int NOT NULL DEFAULT 0, `createdAt` timestamp NOT NULL DEFAULT (now()), CONSTRAINT `shipping_companies_id` PRIMARY KEY(`id`))',
    },
    {
      name: 'payment_companies',
      ddl: 'CREATE TABLE IF NOT EXISTS `payment_companies` (`id` int AUTO_INCREMENT NOT NULL, `name` varchar(100) NOT NULL, `isActive` int NOT NULL DEFAULT 1, `sortOrder` int NOT NULL DEFAULT 0, `createdAt` timestamp NOT NULL DEFAULT (now()), CONSTRAINT `payment_companies_id` PRIMARY KEY(`id`))',
    },
    {
      name: 'site_content',
      ddl: 'CREATE TABLE IF NOT EXISTS `site_content` (`id` int AUTO_INCREMENT NOT NULL, `section` varchar(50) NOT NULL, `key` varchar(100) NOT NULL, `value` text NOT NULL, `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP, CONSTRAINT `site_content_id` PRIMARY KEY(`id`), UNIQUE KEY `site_content_section_key` (`section`, `key`))',
    },
    {
      name: 'section_pages',
      ddl: 'CREATE TABLE IF NOT EXISTS `section_pages` (`id` int AUTO_INCREMENT NOT NULL, `categoryId` int NOT NULL, `pageTitle` varchar(255) NOT NULL, `slug` varchar(120) NOT NULL, `heroTitle` varchar(255) NULL, `heroSubtitle` text NULL, `heroImageUrl` text NULL, `description` mediumtext NULL, `isVisible` int NOT NULL DEFAULT 1, `seoTitle` varchar(255) NULL, `seoDescription` text NULL, `sortOrder` int NOT NULL DEFAULT 0, `createdAt` timestamp NOT NULL DEFAULT (now()), `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP, CONSTRAINT `section_pages_id` PRIMARY KEY(`id`), UNIQUE KEY `section_pages_categoryId` (`categoryId`), UNIQUE KEY `section_pages_slug` (`slug`))',
    },
    {
      name: 'blog_posts',
      ddl: 'CREATE TABLE IF NOT EXISTS `blog_posts` (`id` int AUTO_INCREMENT NOT NULL, `title` varchar(255) NOT NULL, `slug` varchar(255) NOT NULL, `excerpt` text NULL, `content` mediumtext NOT NULL, `coverImageUrl` text NULL, `authorId` int NULL, `authorName` varchar(255) NULL, `status` enum(\'draft\',\'published\') NOT NULL DEFAULT \'draft\', `publishedAt` timestamp NULL, `seoTitle` varchar(255) NULL, `seoDescription` text NULL, `tags` varchar(500) NULL, `viewCount` int NOT NULL DEFAULT 0, `createdAt` timestamp NOT NULL DEFAULT (now()), `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP, CONSTRAINT `blog_posts_id` PRIMARY KEY(`id`), UNIQUE KEY `blog_posts_slug` (`slug`))',
    },
  ];
  for (const t of tablesToCreate) {
    try {
      await db.execute(sql.raw(t.ddl));
      console.log(`[Migration] Table ${t.name} ready`);
    } catch (e: any) {
      console.warn(`[Migration] Warning creating ${t.name}:`, e?.message || e);
    }
  }
}

export async function getDb() {
  // Use DATABASE_URL, or fall back to Railway's auto-injected MYSQL_URL
  const dbUrl = process.env.DATABASE_URL || process.env.MYSQL_URL;
  if (!_db && dbUrl) {
    try {
      // Use connection pool for better performance (reuses connections instead of creating new ones)
      const pool = createPool({
        uri: dbUrl,
        connectionLimit: 10,      // max 10 simultaneous connections
        waitForConnections: true,
        queueLimit: 0,
        enableKeepAlive: true,
        keepAliveInitialDelay: 10000,
      });
      _db = drizzle(pool);
      console.log("[Database] Connected using pool:", dbUrl.replace(/:([^@]+)@/, ':***@'));
      // Run safe migrations to add any missing columns
      await runSafeMigrations(_db);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) { console.warn("[Database] Cannot upsert user: database not available"); return; }
  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];
    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
    if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
    else if (user.openId === ENV.ownerOpenId) { values.role = 'admin'; updateSet.role = 'admin'; }
    if (!values.lastSignedIn) values.lastSignedIn = new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();
    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) { console.error("[Database] Failed to upsert user:", error); throw error; }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ===== Products =====
export async function getAllProducts(category?: string, categoryId?: number) {
  const db = await getDb();
  if (!db) return [];

  // If filtering by categoryId (new hierarchical system)
  if (categoryId) {
    // Get all descendant category IDs (self + children + grandchildren)
    const allCats = await db.select().from(categories);
    const getDescendantIds = (parentId: number): number[] => {
      const children = allCats.filter(c => c.parentId === parentId);
      return [parentId, ...children.flatMap(c => getDescendantIds(c.id))];
    };
    const ids = getDescendantIds(categoryId);
    return db.select().from(products)
      .where(and(eq(products.isActive, 1), inArray(products.categoryId, ids)))
      .orderBy(products.sortOrder, desc(products.createdAt));
  }

  // Legacy: filter by category name string
  if (category && category !== 'all') {
    return db.select().from(products)
      .where(and(eq(products.isActive, 1), eq(products.category, category as any)))
      .orderBy(products.sortOrder, desc(products.createdAt));
  }

  return db.select().from(products)
    .where(eq(products.isActive, 1))
    .orderBy(products.sortOrder, desc(products.createdAt));
}

// Get products by category slug (for CategoryPage)
export async function getProductsByCategorySlug(slug: string) {
  const db = await getDb();
  if (!db) return { category: null, products: [] };
  const [cat] = await db.select().from(categories).where(eq(categories.slug, slug)).limit(1);
  if (!cat) return { category: null, products: [] };
  // Get all descendant IDs
  const allCats = await db.select().from(categories);
  const getDescendantIds = (parentId: number): number[] => {
    const children = allCats.filter(c => c.parentId === parentId);
    return [parentId, ...children.flatMap(c => getDescendantIds(c.id))];
  };
  const ids = getDescendantIds(cat.id);
  const prods = await db.select().from(products)
    .where(and(eq(products.isActive, 1), inArray(products.categoryId, ids)))
    .orderBy(products.sortOrder, desc(products.createdAt));
  // Build breadcrumb
  const breadcrumb: { id: number; name: string; slug: string }[] = [];
  let current: typeof cat | null = cat;
  while (current) {
    breadcrumb.unshift({ id: current.id, name: current.name, slug: current.slug });
    if (current.parentId) {
      const parent = allCats.find(c => c.id === current!.parentId);
      current = parent ?? null;
    } else {
      current = null;
    }
  }
  // Get subcategories
  const subcategories = allCats.filter(c => c.parentId === cat.id && c.isHidden !== 1);
  return { category: cat, products: prods, breadcrumb, subcategories };
}

export async function getAllProductsAdmin() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(products).orderBy(desc(products.createdAt));
}

export async function getProductById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return result[0];
}

export async function createProduct(data: InsertProduct) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(products).values(data);
  return result;
}

export async function updateProduct(id: number, data: Partial<InsertProduct>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(products).set(data).where(eq(products.id, id));
}

export async function deleteProduct(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  // Delete all product images first
  await db.delete(productImages).where(eq(productImages.productId, id));
  // Hard delete the product permanently
  return db.delete(products).where(eq(products.id, id));
}

// Search products by keyword
export async function searchProducts(keyword: string) {
  const db = await getDb();
  if (!db) return [];

  // Split keyword into individual words and search for each one
  const words = keyword.trim().split(/\s+/).filter(w => w.length >= 2);
  if (words.length === 0) return [];

  // Build OR conditions: any product matching ANY word in name, description, or category
  const wordConditions = words.map(word => {
    const pattern = `%${word}%`;
    return or(
      like(products.name, pattern),
      like(products.description, pattern),
      like(products.category, pattern)
    );
  });

  // Use OR across all word conditions so partial matches show up
  const searchCondition = wordConditions.length === 1
    ? wordConditions[0]
    : or(...wordConditions);

  const results = await db.select().from(products)
    .where(and(eq(products.isActive, 1), searchCondition))
    .orderBy(desc(products.createdAt));

  // Sort: products matching MORE words appear first
  if (words.length > 1) {
    results.sort((a, b) => {
      const scoreA = words.filter(w => {
        const lw = w.toLowerCase();
        return (a.name?.toLowerCase().includes(lw) || a.description?.toLowerCase().includes(lw) || a.category?.toLowerCase().includes(lw));
      }).length;
      const scoreB = words.filter(w => {
        const lw = w.toLowerCase();
        return (b.name?.toLowerCase().includes(lw) || b.description?.toLowerCase().includes(lw) || b.category?.toLowerCase().includes(lw));
      }).length;
      return scoreB - scoreA;
    });
  }

  return results;
}

// ===== Product Images =====
export async function getProductImages(productId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(productImages)
    .where(eq(productImages.productId, productId))
    .orderBy(productImages.sortOrder);
}

export async function addProductImage(data: InsertProductImage) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  // Check max 7 images
  const existing = await db.select().from(productImages).where(eq(productImages.productId, data.productId!));
  if (existing.length >= 7) throw new Error("Maximum 7 images per product");
  return db.insert(productImages).values(data);
}

export async function deleteProductImage(imageId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(productImages).where(eq(productImages.id, imageId));
}

export async function reorderProductImages(productId: number, imageIds: number[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  for (let i = 0; i < imageIds.length; i++) {
    await db.update(productImages).set({ sortOrder: i }).where(
      and(eq(productImages.id, imageIds[i]), eq(productImages.productId, productId))
    );
  }
}

export async function getProductWithImages(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const [product] = await db.select().from(products).where(eq(products.id, id)).limit(1);
  if (!product) return undefined;
  const images = await db.select().from(productImages)
    .where(eq(productImages.productId, id))
    .orderBy(productImages.sortOrder);
  // Fetch category priceLocked status + slug for navigation
  let categoryPriceLocked = 0;
  let categorySlug = "";
  if (product.categoryId) {
    const [cat] = await db.select({ priceLocked: categories.priceLocked, slug: categories.slug })
      .from(categories).where(eq(categories.id, product.categoryId)).limit(1);
    if (cat) {
      categoryPriceLocked = cat.priceLocked ?? 0;
      categorySlug = cat.slug ?? "";
    }
  }
  return { ...product, images, categoryPriceLocked, categorySlug };
}

export async function getAllProductsWithImages() {
  const db = await getDb();
  if (!db) return [];
  const allProducts = await db.select().from(products).orderBy(desc(products.createdAt));
  const allImages = await db.select().from(productImages).orderBy(productImages.sortOrder);
  // Fetch all categories once to get priceLocked status (avoid N+1)
  const allCats = await db.select({ id: categories.id, priceLocked: categories.priceLocked }).from(categories);
  const catMap = new Map(allCats.map(c => [c.id, c.priceLocked ?? 0]));
  return allProducts.map(p => ({
    ...p,
    images: allImages.filter(img => img.productId === p.id),
    categoryPriceLocked: p.categoryId ? (catMap.get(Number(p.categoryId)) ?? 0) : 0,
  }));
}

// ===== Orders =====
export async function createOrder(orderData: InsertOrder, items: InsertOrderItem[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(orders).values(orderData);
  const [newOrder] = await db.select().from(orders).where(eq(orders.orderNumber, orderData.orderNumber)).limit(1);
  if (newOrder && items.length > 0) {
    const itemsWithOrderId = items.map(item => ({ ...item, orderId: newOrder.id }));
    await db.insert(orderItems).values(itemsWithOrderId);
  }
  return newOrder;
}

export async function getAllOrders() {
  const db = await getDb();
  if (!db) return [];
  const allOrders = await db.select().from(orders).orderBy(desc(orders.createdAt));
  const allItems = await db.select().from(orderItems);
  return allOrders.map(order => ({
    ...order,
    items: allItems.filter(item => item.orderId === order.id),
  }));
}

export async function getOrderById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  if (!order) return undefined;
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, id));
  return { ...order, items };
}

export async function getOrderByNumber(orderNumber: string) {
  const db = await getDb();
  if (!db) return undefined;
  const [order] = await db.select().from(orders).where(eq(orders.orderNumber, orderNumber)).limit(1);
  if (!order) return undefined;
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
  return { ...order, items };
}

export async function updateOrderStatus(id: number, status: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(orders).set({ status: status as any }).where(eq(orders.id, id));
}

// Confirm order and deduct stock
export async function confirmOrderAndDeductStock(orderId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  // Get order items
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
  // Deduct stock for each item
  for (const item of items) {
    await db.update(products)
      .set({ stock: sql`GREATEST(0, ${products.stock} - ${item.quantity})` })
      .where(eq(products.id, item.productId));
  }
  // Update order status to confirmed
  await db.update(orders).set({ status: "confirmed" }).where(eq(orders.id, orderId));
  return { success: true };
}

// Get orders by user phone (for customer orders page)
export async function getOrdersByPhone(phone: string) {
  const db = await getDb();
  if (!db) return [];
  const userOrders = await db.select().from(orders)
    .where(eq(orders.phone, phone))
    .orderBy(desc(orders.createdAt));
  const result = [];
  for (const order of userOrders) {
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
    result.push({ ...order, items });
  }
  return result;
}

// Get orders by userId (for logged-in customers)
export async function getOrdersByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  const userOrders = await db.select().from(orders)
    .where(eq(orders.userId, userId))
    .orderBy(desc(orders.createdAt));
  const result = [];
  for (const order of userOrders) {
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
    result.push({ ...order, items });
  }
  return result;
}

// Delete order (customer can delete their own pending orders)
export async function deleteOrder(orderId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(orderItems).where(eq(orderItems.orderId, orderId));
  await db.delete(orders).where(eq(orders.id, orderId));
  return { success: true };
}

export async function getOrderStats() {
  const db = await getDb();
  if (!db) return { totalOrders: 0, totalRevenue: 0, totalProducts: 0, pendingOrders: 0, returnedOrders: 0 };
  const allOrders = await db.select().from(orders);
  const allProducts = await db.select().from(products).where(eq(products.isActive, 1));
  // Exclude returned and cancelled orders from revenue
  const revenueOrders = allOrders.filter(o => o.status !== 'returned' && o.status !== 'cancelled');
  const totalRevenue = revenueOrders.reduce((sum, o) => sum + parseFloat(o.total as string), 0);
  const pendingOrders = allOrders.filter(o => o.status === 'pending').length;
  const returnedOrders = allOrders.filter(o => o.status === 'returned').length;
  return {
    totalOrders: allOrders.length,
    totalRevenue,
    totalProducts: allProducts.length,
    pendingOrders,
    returnedOrders,
  };
}

// ===== User Management (Admin) =====
export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];
  // Use raw SQL to include the phone column (added via safe migration)
  const result = await db.execute(sql.raw(`
    SELECT id, name, email, role, loginMethod, phone, createdAt, lastSignedIn
    FROM users
    ORDER BY createdAt DESC
  `));
  const rows = (result as unknown as [any[], any])[0];
  return (rows as any[]).map((row: any) => ({
    id: row.id as number,
    name: row.name as string | null,
    email: row.email as string | null,
    role: (row.role ?? 'user') as 'user' | 'admin',
    loginMethod: row.loginMethod as string | null,
    phone: row.phone as string | null,
    createdAt: new Date(row.createdAt),
    lastSignedIn: new Date(row.lastSignedIn),
  }));
}

export async function updateUserRole(userId: number, role: "user" | "admin") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(users).set({ role }).where(eq(users.id, userId));
  return { success: true };
}

export async function deleteUserById(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  // Unlink orders from this user
  await db.update(orders).set({ userId: null }).where(eq(orders.userId, userId));
  await db.delete(users).where(eq(users.id, userId));
  return { success: true };
}

export async function getUserById(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Update user phone number
export async function updateUserPhone(userId: number, phone: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.execute(sql.raw(`UPDATE users SET phone = '${phone.replace(/'/g, "''")}' WHERE id = ${userId}`));
  return { success: true };
}

// Get unique guest customers (ordered without login) from orders table
export async function getGuestCustomers() {
  const db = await getDb();
  if (!db) return [];
  // Get all orders where userId is null, grouped by phone to get unique guests
  const guestOrders = await db.select({
    customerName: orders.customerName,
    phone: orders.phone,
    governorate: orders.governorate,
    createdAt: orders.createdAt,
  }).from(orders)
    .where(sql`${orders.userId} IS NULL`)
    .orderBy(desc(orders.createdAt));
  // Deduplicate by phone — keep the latest order info per phone
  const seen = new Map<string, typeof guestOrders[0]>();
  for (const o of guestOrders) {
    if (!seen.has(o.phone)) seen.set(o.phone, o);
  }
  return Array.from(seen.values());
}

// ===== Categories =====
// ===== Hierarchical Categories =====

/** Helper: generate a URL-safe Arabic slug */
function generateSlug(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\u0600-\u06FFa-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || `cat-${Date.now()}`;
}

export async function getAllCategories() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(categories).where(eq(categories.isHidden, 0)).orderBy(categories.sortOrder, categories.name);
}

export async function getAllCategoriesAdmin() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(categories).orderBy(categories.sortOrder, categories.name);
}

export async function getCategoryById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const [cat] = await db.select().from(categories).where(eq(categories.id, id)).limit(1);
  return cat ?? null;
}

export async function getCategoryBySlug(slug: string) {
  const db = await getDb();
  if (!db) return null;
  const [cat] = await db.select().from(categories).where(eq(categories.slug, slug)).limit(1);
  return cat ?? null;
}

export async function createCategory(
  name: string,
  icon: string = "Package2",
  parentId?: number | null,
  options?: { seoTitle?: string; seoDescription?: string; sortOrder?: number }
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  // Generate unique slug
  let slug = generateSlug(name);
  const existing = await db.select({ id: categories.id }).from(categories).where(eq(categories.slug, slug)).limit(1);
  if (existing.length > 0) slug = `${slug}-${Date.now()}`;
  await db.insert(categories).values({
    name: name.trim(),
    slug,
    icon,
    parentId: parentId ?? null,
    sortOrder: options?.sortOrder ?? 0,
    seoTitle: options?.seoTitle ?? null,
    seoDescription: options?.seoDescription ?? null,
    isHidden: 0,
    priceLocked: 0,
  });
  const [created] = await db.select().from(categories).where(eq(categories.slug, slug)).limit(1);
  return created;
}

export async function updateCategory(
  id: number,
  data: {
    name?: string;
    icon?: string;
    imageUrl?: string | null;
    parentId?: number | null;
    isHidden?: number;
    priceLocked?: number;
    sortOrder?: number;
    seoTitle?: string | null;
    seoDescription?: string | null;
  }
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const updateData: Record<string, unknown> = { ...data };
  // If name changed, regenerate slug
  if (data.name) {
    let slug = generateSlug(data.name);
    const existing = await db.select({ id: categories.id }).from(categories)
      .where(and(eq(categories.slug, slug), sql`id != ${id}`))
      .limit(1);
    if (existing.length > 0) slug = `${slug}-${Date.now()}`;
    updateData.slug = slug;
  }
  await db.update(categories).set(updateData as any).where(eq(categories.id, id));
  return getCategoryById(id);
}

export async function deleteCategoryById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  // Check if any active product uses this category
  const inUse = await db.select({ id: products.id }).from(products)
    .where(and(eq(products.categoryId, id), eq(products.isActive, 1)))
    .limit(1);
  if (inUse.length > 0) throw new Error("لا يمكن حذف الفئة لأنها مستخدمة في منتجات نشطة");
  // Check if has children
  const hasChildren = await db.select({ id: categories.id }).from(categories)
    .where(eq(categories.parentId, id))
    .limit(1);
  if (hasChildren.length > 0) throw new Error("لا يمكن حذف الفئة لأنها تحتوي على فئات فرعية — احذف الفئات الفرعية أولاً");
  await db.delete(categories).where(eq(categories.id, id));
  return { success: true };
}

export async function reorderCategories(orderedIds: number[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  for (let i = 0; i < orderedIds.length; i++) {
    await db.update(categories).set({ sortOrder: i }).where(eq(categories.id, orderedIds[i]));
  }
  return { success: true };
}

// Legacy compat — keep old functions working
export async function updateCategoryIcon(name: string, icon: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(categories).set({ icon }).where(eq(categories.name, name));
  const [updated] = await db.select().from(categories).where(eq(categories.name, name)).limit(1);
  return updated;
}

export async function deleteCategoryByName(name: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [cat] = await db.select().from(categories).where(eq(categories.name, name)).limit(1);
  if (!cat) throw new Error("الفئة غير موجودة");
  return deleteCategoryById(cat.id);
}

// Return order and restore stock
export async function returnOrderAndRestoreStock(orderId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  // Get order to verify it's in a returnable state
  const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
  if (!order) throw new Error("الطلب غير موجود");
  if (!["delivered", "shipped", "confirmed"].includes(order.status)) {
    throw new Error("لا يمكن إرجاع هذا الطلب — الحالة الحالية: " + order.status);
  }
  // Restore stock for each item
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
  for (const item of items) {
    await db.update(products)
      .set({ stock: sql`${products.stock} + ${item.quantity}` })
      .where(eq(products.id, item.productId));
  }
  // Update order status to returned
  await db.update(orders).set({ status: "returned" }).where(eq(orders.id, orderId));
  return { success: true };
}

// ===== Search Analytics =====
export async function logSearch(keyword: string, resultsCount: number, userId?: number) {
  const db = await getDb();
  if (!db) return;
  try {
    await db.insert(searchLogs).values({
      keyword: keyword.trim().toLowerCase(),
      resultsCount,
      userId: userId ?? null,
    });
  } catch (e) {
    // Non-critical, don't throw
    console.warn("[Search] Failed to log search:", e);
  }
}

export async function getSearchAnalytics() {
  const db = await getDb();
  if (!db) return [];
  // Return top keywords with count
  const result = await db.execute(sql`
    SELECT keyword, COUNT(*) as searchCount, AVG(resultsCount) as avgResults, MAX(createdAt) as lastSearched
    FROM search_logs
    GROUP BY keyword
    ORDER BY searchCount DESC
    LIMIT 100
  `);
  return (result[0] as unknown) as Array<{ keyword: string; searchCount: number; avgResults: number; lastSearched: Date }>;
}

export async function getSearchLogs(page: number = 1, limit: number = 50) {
  const db = await getDb();
  if (!db) return { logs: [], total: 0, topSearches: [] };
  const offset = (page - 1) * limit;
  const [logsResult, countResult, topResult] = await Promise.all([
    db.execute(sql`SELECT id, keyword as \`query\`, resultsCount, createdAt FROM search_logs ORDER BY createdAt DESC LIMIT ${limit} OFFSET ${offset}`),
    db.execute(sql`SELECT COUNT(*) as total FROM search_logs`),
    db.execute(sql`SELECT keyword as \`query\`, COUNT(*) as count FROM search_logs GROUP BY keyword ORDER BY count DESC LIMIT 20`),
  ]);
  const logs = (logsResult[0] as unknown) as Array<{ id: number; query: string; resultsCount: number; createdAt: Date }>;
  const total = ((countResult[0] as unknown) as Array<{ total: number }>)[0]?.total ?? 0;
  const topSearches = (topResult[0] as unknown) as Array<{ query: string; count: number }>;
  return { logs, total: Number(total), topSearches };
}

export async function clearSearchLogs() {
  const db = await getDb();
  if (!db) return;
  await db.execute(sql`DELETE FROM search_logs`);
}

export async function deleteOldSearchLogs() {
  const db = await getDb();
  if (!db) return;
  await db.execute(sql`DELETE FROM search_logs WHERE createdAt < DATE_SUB(NOW(), INTERVAL 45 DAY)`);
  console.log("[Cleanup] Deleted search logs older than 45 days");
}

// ===== Product Variants =====

export async function getProductVariants(productId: number) {
  const db = await getDb();
  if (!db) return [];
  // Get all variants for this product, joining with products table to get variant product details
  const result = await db.execute(sql`
    SELECT pv.id, pv.productId, pv.variantProductId, pv.variantLabel, pv.variantValue, pv.sortOrder,
           p.name as variantProductName, p.price as variantProductPrice,
           p.wholesalePrice as variantProductWholesalePrice, p.imageUrl as variantProductImage
    FROM product_variants pv
    JOIN products p ON p.id = pv.variantProductId
    WHERE pv.productId = ${productId}
    ORDER BY pv.sortOrder ASC, pv.id ASC
  `);
  return (result[0] as unknown) as Array<{
    id: number; productId: number; variantProductId: number;
    variantLabel: string; variantValue: string; sortOrder: number;
    variantProductName: string; variantProductPrice: string;
    variantProductWholesalePrice: string | null; variantProductImage: string | null;
  }>;
}

export async function addProductVariant(data: InsertProductVariant) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(productVariants).values(data);
}

export async function deleteProductVariant(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(productVariants).where(eq(productVariants.id, id));
}

export async function deleteAllProductVariants(productId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(productVariants).where(eq(productVariants.productId, productId));
}

// ===== Reorder Products =====
export async function reorderProducts(orderedIds: number[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  for (let i = 0; i < orderedIds.length; i++) {
    await db.update(products).set({ sortOrder: i }).where(eq(products.id, orderedIds[i]));
  }
}

// ===== Store Settings =====
export async function getStoreSetting(key: string): Promise<string | null> {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(storeSettings).where(eq(storeSettings.key, key)).limit(1);
  return rows[0]?.value ?? null;
}

export async function setStoreSetting(key: string, value: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(storeSettings).values({ key, value })
    .onDuplicateKeyUpdate({ set: { value, updatedAt: new Date() } });
}

// ===== Category Attributes (Dynamic Filters) =====

export async function getCategoryAttributes(categoryId: number) {
  const db = await getDb();
  if (!db) return [];

  // Get direct attributes for this category
  const direct = await db.select().from(categoryAttributes)
    .where(and(eq(categoryAttributes.categoryId, categoryId), eq(categoryAttributes.isActive, 1)))
    .orderBy(categoryAttributes.sortOrder);

  // Also get attributes from subcategories (for parent categories)
  const subs = await db.select({ id: categories.id }).from(categories)
    .where(eq(categories.parentId, categoryId));

  if (subs.length === 0) return direct;

  // Collect attrs from all subcategories, deduplicate by slug (keep first)
  const subIds = subs.map(s => s.id);
  const subAttrs = await db.select().from(categoryAttributes)
    .where(and(inArray(categoryAttributes.categoryId, subIds), eq(categoryAttributes.isActive, 1)))
    .orderBy(categoryAttributes.sortOrder);

  // Merge: direct attrs first, then sub attrs not already present by slug
  const seenSlugs = new Set(direct.map(a => a.slug));
  const merged = [...direct];
  for (const a of subAttrs) {
    if (!seenSlugs.has(a.slug)) {
      seenSlugs.add(a.slug);
      merged.push(a);
    }
  }
  return merged;
}

export async function getCategoryAttributesAdmin(categoryId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(categoryAttributes)
    .where(eq(categoryAttributes.categoryId, categoryId))
    .orderBy(categoryAttributes.sortOrder);
}

export async function createCategoryAttribute(data: InsertCategoryAttribute) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(categoryAttributes).values(data);
  return result;
}

export async function updateCategoryAttribute(id: number, data: Partial<InsertCategoryAttribute>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(categoryAttributes).set({ ...data, updatedAt: new Date() }).where(eq(categoryAttributes.id, id));
}

export async function deleteCategoryAttribute(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  // Delete all product values for this attribute first
  await db.delete(productAttributeValues).where(eq(productAttributeValues.attributeId, id));
  await db.delete(categoryAttributes).where(eq(categoryAttributes.id, id));
}

export async function reorderCategoryAttributes(orderedIds: number[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  for (let i = 0; i < orderedIds.length; i++) {
    await db.update(categoryAttributes).set({ sortOrder: i }).where(eq(categoryAttributes.id, orderedIds[i]));
  }
}

// ===== Product Attribute Values =====

export async function getProductAttributeValues(productId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(productAttributeValues)
    .where(eq(productAttributeValues.productId, productId));
}

export async function getProductsAttributeValues(productIds: number[]) {
  const db = await getDb();
  if (!db || productIds.length === 0) return [];
  return db.select().from(productAttributeValues)
    .where(inArray(productAttributeValues.productId, productIds));
}

export async function upsertProductAttributeValue(productId: number, attributeId: number, value: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  // Check if exists
  const existing = await db.select().from(productAttributeValues)
    .where(and(
      eq(productAttributeValues.productId, productId),
      eq(productAttributeValues.attributeId, attributeId)
    )).limit(1);

  if (existing.length > 0) {
    if (value === '') {
      // Empty value = delete the attribute value
      await db.delete(productAttributeValues)
        .where(and(
          eq(productAttributeValues.productId, productId),
          eq(productAttributeValues.attributeId, attributeId)
        ));
    } else {
      await db.update(productAttributeValues)
        .set({ value, updatedAt: new Date() })
        .where(and(
          eq(productAttributeValues.productId, productId),
          eq(productAttributeValues.attributeId, attributeId)
        ));
    }
  } else if (value !== '') {
    await db.insert(productAttributeValues).values({ productId, attributeId, value });
  }
}

export async function bulkUpsertProductAttributeValues(productId: number, values: { attributeId: number; value: string }[]) {
  for (const { attributeId, value } of values) {
    await upsertProductAttributeValue(productId, attributeId, value);
  }
}

export async function deleteProductAttributeValues(productId: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(productAttributeValues).where(eq(productAttributeValues.productId, productId));
}

// Get all unique values for an attribute across all products (for filter options)
export async function getAttributeDistinctValues(attributeId: number): Promise<string[]> {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.select({ value: productAttributeValues.value })
    .from(productAttributeValues)
    .where(eq(productAttributeValues.attributeId, attributeId));
  // Flatten comma-separated multiselect values
  const allValues = new Set<string>();
  for (const row of rows) {
    row.value.split(',').map(v => v.trim()).filter(Boolean).forEach(v => allValues.add(v));
  }
  return Array.from(allValues).sort();
}


// Seed categories with default data if the table is empty
export async function seedCategories(): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.warn("[Seed] DB not available, skipping categories seed");
    return;
  }
  const existing = await db.select({ id: categories.id }).from(categories).limit(1);
  if (existing.length > 0) {
    console.log("[Seed] categories already has data, skipping seed");
    return;
  }

  // Root categories first
  const rootCategories = [
    { id: 1, name: "العبوات", slug: "al-ubwat", icon: "Package2", parentId: null, sortOrder: 0 },
    { id: 2, name: "المواد الأولية", slug: "al-mawad-al-awliya", icon: "FlaskConical", parentId: null, sortOrder: 1 },
    { id: 3, name: "الصباغات", slug: "al-sibaghat", icon: "Droplets", parentId: null, sortOrder: 2 },
  ];

  for (const cat of rootCategories) {
    await db.insert(categories).values({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      icon: cat.icon,
      parentId: cat.parentId,
      sortOrder: cat.sortOrder,
      isHidden: 0,
      priceLocked: 0,
    });
  }

  // Sub-categories
  const subCategories = [
    { id: 4, name: "عبوات بلاستيكية", slug: "ubwat-blastikiya", icon: "Box", parentId: 1, sortOrder: 0 },
    { id: 5, name: "عبوات زجاجية", slug: "ubwat-zujajiya", icon: "Beaker", parentId: 1, sortOrder: 1 },
    { id: 6, name: "مواد كيميائية", slug: "mawad-kimiyaiya", icon: "FlaskConical", parentId: 2, sortOrder: 0 },
    { id: 7, name: "مواد طبيعية", slug: "mawad-tabiiya", icon: "Leaf", parentId: 2, sortOrder: 1 },
    { id: 8, name: "صباغات سائلة", slug: "sibaghat-saila", icon: "Droplets", parentId: 3, sortOrder: 0 },
    { id: 9, name: "صباغات جافة", slug: "sibaghat-jafa", icon: "Layers", parentId: 3, sortOrder: 1 },
  ];

  for (const cat of subCategories) {
    await db.insert(categories).values({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      icon: cat.icon,
      parentId: cat.parentId,
      sortOrder: cat.sortOrder,
      isHidden: 0,
      priceLocked: 0,
    });
  }

  console.log("[Seed] categories seeded with default data");
}

// Seed demo filters (category attributes) and link them to existing products
export async function seedFilters(): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.warn("[Seed] DB not available, skipping filters seed");
    return;
  }

  // Check if filters already exist
  const existing = await db.select({ id: categoryAttributes.id }).from(categoryAttributes).limit(1);
  if (existing.length > 0) {
    console.log("[Seed] filters already seeded, skipping");
    return;
  }

  // Get all categories
  const allCats = await db.select().from(categories);
  const getCatId = (slug: string) => allCats.find(c => c.slug === slug)?.id;

  // Define attributes per category slug
  const attrDefs: { slug: string; attrs: { name: string; slug: string; type: "select" | "multiselect" | "range" | "boolean"; unit?: string }[] }[] = [
    {
      slug: "al-ubwat", // العبوات (parent)
      attrs: [
        { name: "اللون", slug: "color", type: "multiselect" },
        { name: "الحجم", slug: "hajm", type: "select", unit: "مل" },
        { name: "المادة", slug: "madda", type: "select" },
      ],
    },
    {
      slug: "ubwat-blastikiya", // عبوات بلاستيكية
      attrs: [
        { name: "اللون", slug: "color", type: "multiselect" },
        { name: "الحجم", slug: "hajm", type: "select", unit: "مل" },
        { name: "نوع البلاستيك", slug: "plastic-type", type: "select" },
        { name: "الشكل", slug: "shape", type: "select" },
      ],
    },
    {
      slug: "ubwat-zujajiya", // عبوات زجاجية
      attrs: [
        { name: "اللون", slug: "color", type: "multiselect" },
        { name: "الحجم", slug: "hajm", type: "select", unit: "مل" },
        { name: "الشكل", slug: "shape", type: "select" },
        { name: "يحتوي على غطاء", slug: "has-cap", type: "boolean" },
      ],
    },
    {
      slug: "mawad-kimiyaiya", // مواد كيميائية
      attrs: [
        { name: "الحالة", slug: "state", type: "select" },
        { name: "درجة النقاء", slug: "purity", type: "select" },
        { name: "الوزن", slug: "weight", type: "range", unit: "كغ" },
      ],
    },
    {
      slug: "mawad-tabiiya", // مواد طبيعية
      attrs: [
        { name: "المصدر", slug: "source", type: "select" },
        { name: "الحالة", slug: "state", type: "select" },
        { name: "الوزن", slug: "weight", type: "range", unit: "كغ" },
      ],
    },
    {
      slug: "sibaghat-saila", // صباغات سائلة
      attrs: [
        { name: "اللون", slug: "color", type: "multiselect" },
        { name: "الحجم", slug: "hajm", type: "select", unit: "لتر" },
        { name: "قابل للذوبان في الماء", slug: "water-soluble", type: "boolean" },
      ],
    },
    {
      slug: "sibaghat-jafa", // صباغات جافة
      attrs: [
        { name: "اللون", slug: "color", type: "multiselect" },
        { name: "الوزن", slug: "weight", type: "range", unit: "كغ" },
        { name: "قابل للذوبان في الماء", slug: "water-soluble", type: "boolean" },
      ],
    },
    {
      slug: "al-mawad-al-awliya", // المواد الأولية (parent)
      attrs: [
        { name: "الحالة", slug: "state", type: "select" },
        { name: "الوزن", slug: "weight", type: "range", unit: "كغ" },
      ],
    },
    {
      slug: "al-sibaghat", // الصباغات (parent)
      attrs: [
        { name: "اللون", slug: "color", type: "multiselect" },
        { name: "قابل للذوبان في الماء", slug: "water-soluble", type: "boolean" },
      ],
    },
  ];

  // Insert attributes and collect their IDs
  const attrIdMap: Record<string, number> = {}; // "catSlug:attrSlug" -> id

  for (const { slug, attrs } of attrDefs) {
    const catId = getCatId(slug);
    if (!catId) continue;
    for (let i = 0; i < attrs.length; i++) {
      const attr = attrs[i];
      const [result] = await db.insert(categoryAttributes).values({
        categoryId: catId,
        name: attr.name,
        slug: attr.slug,
        type: attr.type,
        unit: attr.unit ?? null,
        sortOrder: i,
        isActive: 1,
      });
      const insertId = (result as any).insertId;
      if (insertId) attrIdMap[`${slug}:${attr.slug}`] = insertId;
    }
  }

  // Get all products and assign demo values based on their category
  const allProds = await db.select().from(products).where(eq(products.isActive, 1));

  // Demo values per attribute slug
  const demoValues: Record<string, string[]> = {
    color: ["أبيض", "أزرق", "أخضر", "أحمر", "شفاف", "أسود", "بيج"],
    hajm: ["100", "200", "250", "500", "750", "1000", "2000"],
    madda: ["PET", "HDPE", "PP", "PVC", "زجاج"],
    "plastic-type": ["PET", "HDPE", "PP", "PVC"],
    shape: ["دائري", "مربع", "مستطيل", "بيضاوي"],
    "has-cap": ["نعم", "لا"],
    state: ["سائل", "صلب", "مسحوق", "حبيبات"],
    purity: ["99%", "98%", "95%", "90%"],
    weight: ["1", "5", "10", "25", "50"],
    source: ["نباتي", "حيواني", "معدني", "اصطناعي"],
    "water-soluble": ["نعم", "لا"],
  };

  const getRandom = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];

  for (const prod of allProds) {
    const cat = allCats.find(c => c.id === prod.categoryId);
    if (!cat) continue;

    // Find matching attr defs for this category
    const catDef = attrDefs.find(d => d.slug === cat.slug);
    if (!catDef) continue;

    for (const attr of catDef.attrs) {
      const attrId = attrIdMap[`${cat.slug}:${attr.slug}`];
      if (!attrId) continue;
      const vals = demoValues[attr.slug];
      if (!vals) continue;
      const value = attr.type === "multiselect"
        ? [getRandom(vals), getRandom(vals)].filter((v, i, a) => a.indexOf(v) === i).join(",")
        : getRandom(vals);
      await upsertProductAttributeValue(prod.id, attrId, value);
    }
  }

  console.log("[Seed] filters seeded with demo data");
}

// ===== Shipping Companies =====
export async function getShippingCompanies() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(shippingCompanies)
    .where(eq(shippingCompanies.isActive, 1))
    .orderBy(shippingCompanies.sortOrder, shippingCompanies.createdAt);
}

export async function getAllShippingCompaniesAdmin() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(shippingCompanies)
    .orderBy(shippingCompanies.sortOrder, shippingCompanies.createdAt);
}

export async function addShippingCompany(name: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await db.select().from(shippingCompanies).orderBy(desc(shippingCompanies.sortOrder)).limit(1);
  const nextSort = existing.length > 0 ? (existing[0].sortOrder + 1) : 0;
  await db.insert(shippingCompanies).values({ name, isActive: 1, sortOrder: nextSort });
  return { success: true };
}

export async function deleteShippingCompany(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(shippingCompanies).where(eq(shippingCompanies.id, id));
  return { success: true };
}

export async function toggleShippingCompany(id: number, isActive: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(shippingCompanies).set({ isActive }).where(eq(shippingCompanies.id, id));
  return { success: true };
}

// ===== Payment Companies =====
export async function getPaymentCompanies() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(paymentCompanies)
    .where(eq(paymentCompanies.isActive, 1))
    .orderBy(paymentCompanies.sortOrder, paymentCompanies.createdAt);
}

export async function getAllPaymentCompaniesAdmin() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(paymentCompanies)
    .orderBy(paymentCompanies.sortOrder, paymentCompanies.createdAt);
}

export async function addPaymentCompany(name: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await db.select().from(paymentCompanies).orderBy(desc(paymentCompanies.sortOrder)).limit(1);
  const nextSort = existing.length > 0 ? (existing[0].sortOrder + 1) : 0;
  await db.insert(paymentCompanies).values({ name, isActive: 1, sortOrder: nextSort });
  return { success: true };
}

export async function deletePaymentCompany(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(paymentCompanies).where(eq(paymentCompanies.id, id));
  return { success: true };
}

export async function togglePaymentCompany(id: number, isActive: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(paymentCompanies).set({ isActive }).where(eq(paymentCompanies.id, id));
  return { success: true };
}

// ===== Site Content (CMS) =====
// Default content fallback — used when DB has no value
const SITE_CONTENT_DEFAULTS: Record<string, Record<string, string>> = {
  hero: {
    headline_line1: "موردك الموثوق",
    headline_line2: "للمواد الأولية",
    subheadline: "نخدم المصانع والشركات الصناعية بمواد أولية مختارة بعناية — جودة موثوقة وتوريد منتظم.",
  },
  about: {
    title: "KOTOB GROUP",
    subtitle: "للمواد الأولية الصناعية",
    body: "شركة سورية متخصصة في توريد المواد الأولية الصناعية منذ عام 2005. نخدم أكثر من 9 قطاعات صناعية بمواد عالية الجودة وفق المعايير الدولية.",
  },
  stats: {
    stat1_value: "2005",
    stat1_label: "سنة التأسيس",
    stat2_value: "+10",
    stat2_label: "أقسام متخصصة",
    stat3_value: "+500",
    stat3_label: "منتج متاح",
    stat4_value: "+200",
    stat4_label: "عميل صناعي",
  },
  contact: {
    page_title: "تواصل معنا — Kotob Group",
    hero_badge: "تواصل معنا",
    hero_title: "نحن هنا لخدمتك",
    hero_subtitle: "تواصل مع فريق Kotob Group لأي استفسار أو طلب عرض سعر أو معلومات عن منتجاتنا",
    address_city: "سوريا — دمشق",
    address_detail: "منطقة الصناعة — دوار البيطرة — برج الحرية",
    maps_url: "https://maps.app.goo.gl/wP7Tiadxp28bjWb97",
    email: "info@kotob-group.com",
    email_note: "للاستفسارات والمراسلات الرسمية",
    whatsapp_cta_title: "تواصل معنا عبر واتساب",
    whatsapp_cta_subtitle: "للاستفسارات السريعة وطلبات عروض الأسعار",
    whatsapp_cta_url: "https://wa.me/963965151032",
  },
  contact_phones: {
    phone1_label: "الرقم الرئيسي",
    phone1_number: "+963 965 151 032",
    phone1_href: "tel:+963965151032",
    phone1_whatsapp: "https://wa.me/963965151032",
    phone2_label: "الرقم الثانوي",
    phone2_number: "+963 965 151 022",
    phone2_href: "tel:+963965151022",
    phone2_whatsapp: "https://wa.me/963965151022",
    phone3_label: "الهاتف الأرضي",
    phone3_number: "+963 11 543 0716",
    phone3_href: "tel:+963115430716",
  },
  contact_sectors: {
    sector1_name: "الإضافات الغذائية", sector1_number: "+963 965 151 001", sector1_phone: "963965151001",
    sector2_name: "المذيبات الصناعية", sector2_number: "+963 965 151 002", sector2_phone: "963965151002",
    sector3_name: "مواد التنظيف", sector3_number: "+963 965 151 008", sector3_phone: "963965151008",
    sector4_name: "خامات التجميل", sector4_number: "+963 965 151 020", sector4_phone: "963965151020",
    sector5_name: "العطور والمركبات العطرية", sector5_number: "+963 965 151 022", sector5_phone: "963965151022",
    sector6_name: "الأسمدة الزراعية / البيطرية", sector6_number: "+963 965 151 029", sector6_phone: "963965151029",
    sector7_name: "الصناعات النسيجية", sector7_number: "+963 965 151 031", sector7_phone: "963965151031",
    sector8_name: "مواد المستحضرات التجميلية (تجزئة)", sector8_number: "+963 965 151 032", sector8_phone: "963965151032",
    sector9_name: "المستحضرات الصيدلانية", sector9_number: "+963 965 151 033", sector9_phone: "963965151033",
    sector10_name: "الأصبغة والملونات", sector10_number: "+963 965 151 044", sector10_phone: "963965151044",
    sector11_name: "العبوات والتغليف", sector11_number: "+963 965 151 045", sector11_phone: "963965151045",
  },
  footer: {
    description: "متجر متخصص في عبوات التجميل والعناية الشخصية — زجاجات، مضخات، بخاخات، أغطية، مطربانات.",
    address: "دمشق - الصناعة - دوار البيطرة - برج الحرية",
    phone: "+963 965 151 032",
    phone_href: "https://wa.me/963965151032",
    facebook_url: "https://www.facebook.com/kotob.cosmetic",
    instagram_url: "https://www.instagram.com/kotobcosmetic",
    copyright: "KOTOB Store — جميع الحقوق محفوظة",
  },
  social: {
    facebook_url: "https://www.facebook.com/kotob.cosmetic",
    instagram_url: "https://www.instagram.com/kotobcosmetic",
    whatsapp_float_url: "https://wa.me/963965151032",
    whatsapp_float_number: "963965151032",
  },
};

export async function getSiteContent(section: string): Promise<Record<string, string>> {
  const db = await getDb();
  const defaults = SITE_CONTENT_DEFAULTS[section] ?? {};
  if (!db) return defaults;
  try {
    const rows = await db.select().from(siteContent).where(eq(siteContent.section, section));
    const result = { ...defaults };
    for (const row of rows) {
      result[row.key] = row.value;
    }
    return result;
  } catch {
    return defaults;
  }
}

export async function getAllSiteContent(): Promise<Record<string, Record<string, string>>> {
  const db = await getDb();
  const result: Record<string, Record<string, string>> = {};
  // Start with all defaults
  for (const [section, defaults] of Object.entries(SITE_CONTENT_DEFAULTS)) {
    result[section] = { ...defaults };
  }
  if (!db) return result;
  try {
    const rows = await db.select().from(siteContent);
    for (const row of rows) {
      if (!result[row.section]) result[row.section] = {};
      result[row.section][row.key] = row.value;
    }
  } catch {}
  return result;
}

export async function setSiteContent(section: string, key: string, value: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  // Upsert: update if exists, insert if not
  const existing = await db.select().from(siteContent)
    .where(and(eq(siteContent.section, section), eq(siteContent.key, key)))
    .limit(1);
  if (existing.length > 0) {
    await db.update(siteContent).set({ value }).where(
      and(eq(siteContent.section, section), eq(siteContent.key, key))
    );
  } else {
    await db.insert(siteContent).values({ section, key, value });
  }
  return { success: true };
}

export async function setSiteContentBulk(section: string, data: Record<string, string>) {
  for (const [key, value] of Object.entries(data)) {
    await setSiteContent(section, key, value);
  }
  return { success: true };
}

export function getSiteContentDefaults() {
  return SITE_CONTENT_DEFAULTS;
}
