import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import { COOKIE_NAME } from "../shared/const";
import type { TrpcContext } from "./_core/context";

// Mock db module
vi.mock("./db", () => ({
  getAllProducts: vi.fn().mockResolvedValue([
    { id: 1, name: "مضخة لوشن أبيض", price: "9.50", category: "pumps", stock: 100, unit: "قطعة", isActive: 1 },
    { id: 2, name: "بخاخ أسود", price: "6.00", category: "sprays", stock: 200, unit: "قطعة", isActive: 1 },
  ]),
  getAllProductsAdmin: vi.fn().mockResolvedValue([
    { id: 1, name: "مضخة لوشن أبيض", price: "9.50", category: "pumps", stock: 100, unit: "قطعة", isActive: 1 },
  ]),
  getProductById: vi.fn().mockResolvedValue({ id: 1, name: "مضخة لوشن أبيض", price: "9.50" }),
  createProduct: vi.fn().mockResolvedValue({ id: 3 }),
  updateProduct: vi.fn().mockResolvedValue(undefined),
  deleteProduct: vi.fn().mockResolvedValue(undefined),
  createOrder: vi.fn().mockResolvedValue({ id: 1, orderNumber: "KTP-123-456" }),
  getAllOrders: vi.fn().mockResolvedValue([]),
  getOrderById: vi.fn().mockResolvedValue({
    id: 1,
    orderNumber: "KTP-123-456",
    customerName: "أحمد محمد",
    phone: "+963968089148",
    address: "دمشق، سوريا",
    total: "50.00",
    status: "pending",
    createdAt: new Date(),
    items: [],
  }),
  updateOrderStatus: vi.fn().mockResolvedValue(undefined),
  getOrderStats: vi.fn().mockResolvedValue({ totalOrders: 5, totalRevenue: 250, pendingOrders: 2, totalProducts: 30 }),
  confirmOrderAndDeductStock: vi.fn().mockResolvedValue({ success: true }),
  getOrdersByPhone: vi.fn().mockResolvedValue([]),
  getOrdersByUserId: vi.fn().mockResolvedValue([]),
  getOrderByNumber: vi.fn().mockResolvedValue(null),
  deleteOrder: vi.fn().mockResolvedValue({ success: true }),
  getProductImages: vi.fn().mockResolvedValue([]),
  addProductImage: vi.fn().mockResolvedValue(undefined),
  deleteProductImage: vi.fn().mockResolvedValue(undefined),
  reorderProductImages: vi.fn().mockResolvedValue(undefined),
  getProductWithImages: vi.fn().mockResolvedValue(null),
  getAllProductsWithImages: vi.fn().mockResolvedValue([]),
  getAllUsers: vi.fn().mockResolvedValue([
    { id: 1, name: "مدير", email: "admin@test.com", role: "admin", loginMethod: "google", createdAt: new Date(), lastSignedIn: new Date() },
    { id: 2, name: "عميل", email: "user@test.com", role: "user", loginMethod: "google", createdAt: new Date(), lastSignedIn: new Date() },
  ]),
  updateUserRole: vi.fn().mockResolvedValue({ success: true }),
  deleteUserById: vi.fn().mockResolvedValue({ success: true }),
  getUserById: vi.fn().mockResolvedValue({ id: 2, name: "عميل", email: "user@test.com", role: "user" }),
  upsertUser: vi.fn(),
  getUserByOpenId: vi.fn(),
  getAllCategories: vi.fn().mockResolvedValue([
    { id: 1, name: "عبوات بلاستيك", createdAt: new Date() },
    { id: 2, name: "مضخات", createdAt: new Date() },
  ]),
  createCategory: vi.fn().mockResolvedValue({ id: 3, name: "بخاخات", createdAt: new Date() }),
  deleteCategoryByName: vi.fn().mockResolvedValue({ success: true }),
}));

vi.mock("./pdfGenerator", () => ({
  generateOrderPDF: vi.fn().mockResolvedValue(Buffer.from("fake-pdf")),
  generateWhatsAppLink: vi.fn().mockReturnValue("https://wa.me/963968089148?text=test"),
}));

vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

vi.mock("fs", () => ({
  default: {
    existsSync: vi.fn().mockReturnValue(true),
    mkdirSync: vi.fn(),
    writeFileSync: vi.fn(),
    createReadStream: vi.fn(),
  },
  existsSync: vi.fn().mockReturnValue(true),
  mkdirSync: vi.fn(),
  writeFileSync: vi.fn(),
  createReadStream: vi.fn(),
}));

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

function createAdminContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@kotop.com",
    name: "Admin User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

function createUserContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 2,
    openId: "regular-user",
    email: "user@example.com",
    name: "Regular User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

// ===== Auth Tests =====
describe("auth.logout", () => {
  it("clears session cookie and returns success", async () => {
    const ctx = createAdminContext();
    const clearedCookies: any[] = [];
    (ctx.res as any).clearCookie = (name: string, opts: any) => clearedCookies.push({ name, opts });

    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.logout();

    expect(result).toEqual({ success: true });
    expect(clearedCookies).toHaveLength(1);
    expect(clearedCookies[0]?.name).toBe(COOKIE_NAME);
  });

  it("returns null user for public context", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const user = await caller.auth.me();
    expect(user).toBeNull();
  });
});

// ===== Products Tests =====
describe("products.list", () => {
  it("returns all products for public users", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const products = await caller.products.list({});
    expect(Array.isArray(products)).toBe(true);
    expect(products.length).toBe(2);
  });

  it("filters by category", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const products = await caller.products.list({ category: "pumps" });
    expect(Array.isArray(products)).toBe(true);
  });
});

describe("products.listAdmin", () => {
  it("allows admin to list all products", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const products = await caller.products.listAdmin();
    expect(Array.isArray(products)).toBe(true);
  });

  it("blocks non-admin from listing admin products", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.products.listAdmin()).rejects.toThrow();
  });

  it("blocks unauthenticated users from admin products", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.products.listAdmin()).rejects.toThrow();
  });
});

describe("products.create", () => {
  it("allows admin to create a product", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.products.create({
      name: "منتج جديد",
      price: "15.00",
      category: "bottles",
      stock: 100,
      unit: "قطعة",
    });
    expect(result).toEqual({ success: true });
  });

  it("blocks non-admin from creating products", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.products.create({ name: "منتج", price: "10.00", category: "bottles", stock: 100, unit: "قطعة" })
    ).rejects.toThrow();
  });
});

describe("products.delete", () => {
  it("allows admin to delete a product", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.products.delete({ id: 1 });
    expect(result).toEqual({ success: true });
  });

  it("blocks non-admin from deleting products", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.products.delete({ id: 1 })).rejects.toThrow();
  });
});

// ===== Orders Tests =====
describe("orders.create", () => {
  it("allows public users to create orders", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.orders.create({
      customerName: "أحمد محمد",
      phone: "+963968089148",
      address: "دمشق، سوريا",
      items: [
        { productId: 1, productName: "مضخة لوشن", quantity: 2, price: "9.50", subtotal: "19.00" },
      ],
      total: "19.00",
    });
    expect(result.success).toBe(true);
    expect(result.orderNumber).toBeDefined();
    expect(result.whatsappLink).toContain("wa.me");
  });

  it("creates order with empty items (no server-side validation on empty items)", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    // Empty items are allowed at the API level; validation is done on the frontend
    const result = await caller.orders.create({
      customerName: "أحمد",
      phone: "+963968089148",
      address: "دمشق",
      items: [],
      total: "0.00",
    });
    expect(result.success).toBe(true);
  });
});

describe("orders.list", () => {
  it("allows admin to list orders", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const orders = await caller.orders.list();
    expect(Array.isArray(orders)).toBe(true);
  });

  it("blocks non-admin from listing orders", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.orders.list()).rejects.toThrow();
  });
});

describe("orders.stats", () => {
  it("returns stats for admin", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const stats = await caller.orders.stats();
    expect(stats).toHaveProperty("totalOrders");
    expect(stats).toHaveProperty("totalRevenue");
    expect(stats).toHaveProperty("pendingOrders");
    expect(stats).toHaveProperty("totalProducts");
  });
});

describe("orders.updateStatus", () => {
  it("allows admin to update order status", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.orders.updateStatus({ id: 1, status: "confirmed" });
    expect(result).toEqual({ success: true });
  });
});

describe("users.list", () => {
  it("allows admin to list users", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const users = await caller.users.list();
    expect(Array.isArray(users)).toBe(true);
  });
  it("blocks non-admin from listing users", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.users.list()).rejects.toThrow();
  });
});

describe("users.updateRole", () => {
  it("allows admin to update user role", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.users.updateRole({ id: 999, role: "admin" });
    expect(result).toEqual({ success: true });
  });
  it("blocks non-admin from updating user role", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.users.updateRole({ id: 999, role: "admin" })).rejects.toThrow();
  });
  it("prevents admin from demoting themselves", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    // Admin ID is 1 in createAdminContext
    await expect(caller.users.updateRole({ id: 1, role: "user" })).rejects.toThrow();
  });
});

describe("users.delete", () => {
  it("blocks non-admin from deleting users", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.users.delete({ id: 999 })).rejects.toThrow();
  });
  it("prevents admin from deleting themselves", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    // Admin ID is 1 in createAdminContext
    await expect(caller.users.delete({ id: 1 })).rejects.toThrow();
  });
});

describe("categories", () => {
  it("list is accessible to public", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.categories.list();
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(2);
  });
  it("create requires admin", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.categories.create({ name: "تست" })).rejects.toThrow();
  });
  it("admin can create category", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.categories.create({ name: "بخاخات" });
    expect(result).toBeDefined();
    expect(result?.name).toBe("بخاخات");
  });
  it("delete requires admin", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.categories.delete({ name: "عبوات" })).rejects.toThrow();
  });
  it("admin can delete category", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.categories.delete({ name: "عبوات" });
    expect(result).toEqual({ success: true });
  });
});

describe("products.getWithImagesPublic", () => {
  it("returns null for non-existent product", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.products.getWithImagesPublic({ id: 999 });
    expect(result).toBeNull();
  });
  it("is accessible to public users", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    // Should not throw for public access
    await expect(caller.products.getWithImagesPublic({ id: 1 })).resolves.toBeDefined();
  });
});
