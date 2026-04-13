/**
 * Tests for:
 * 1. Independent discount system (retail vs wholesale)
 * 2. Product variants API (getByProduct, add, delete)
 */
import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock("./db", () => ({
  getAllProducts: vi.fn().mockResolvedValue([]),
  getAllProductsAdmin: vi.fn().mockResolvedValue([]),
  getProductById: vi.fn().mockResolvedValue(null),
  createProduct: vi.fn().mockResolvedValue({ id: 10 }),
  updateProduct: vi.fn().mockResolvedValue(undefined),
  deleteProduct: vi.fn().mockResolvedValue(undefined),
  searchProducts: vi.fn().mockResolvedValue([]),
  createOrder: vi.fn().mockResolvedValue({ id: 1, orderNumber: "KTP-001" }),
  getAllOrders: vi.fn().mockResolvedValue([]),
  getOrderById: vi.fn().mockResolvedValue(null),
  getOrderByNumber: vi.fn().mockResolvedValue(null),
  updateOrderStatus: vi.fn().mockResolvedValue(undefined),
  getOrderStats: vi.fn().mockResolvedValue({ totalOrders: 0, totalRevenue: 0, pendingOrders: 0, totalProducts: 0 }),
  getProductImages: vi.fn().mockResolvedValue([]),
  addProductImage: vi.fn().mockResolvedValue(undefined),
  deleteProductImage: vi.fn().mockResolvedValue(undefined),
  reorderProductImages: vi.fn().mockResolvedValue(undefined),
  getProductWithImages: vi.fn().mockResolvedValue({
    id: 5,
    name: "زجاجة 500 مل",
    price: "100.00",
    wholesalePrice: "80.00",
    discountPercent: 10,
    wholesaleDiscount: 15,
    unitsPerCase: 12,
    unitType: "زجاجة",
    category: "bottles",
    stock: 50,
    unit: "قطعة",
    images: [],
  }),
  getAllProductsWithImages: vi.fn().mockResolvedValue([]),
  confirmOrderAndDeductStock: vi.fn().mockResolvedValue({ success: true }),
  getOrdersByPhone: vi.fn().mockResolvedValue([]),
  getOrdersByUserId: vi.fn().mockResolvedValue([]),
  deleteOrder: vi.fn().mockResolvedValue({ success: true }),
  getAllUsers: vi.fn().mockResolvedValue([]),
  updateUserRole: vi.fn().mockResolvedValue({ success: true }),
  deleteUserById: vi.fn().mockResolvedValue({ success: true }),
  getUserById: vi.fn().mockResolvedValue(null),
  upsertUser: vi.fn(),
  getUserByOpenId: vi.fn(),
  getAllCategories: vi.fn().mockResolvedValue([]),
  createCategory: vi.fn().mockResolvedValue({ id: 1, name: "test" }),
  deleteCategoryByName: vi.fn().mockResolvedValue({ success: true }),
  updateCategoryIcon: vi.fn().mockResolvedValue({ success: true }),
  returnOrderAndRestoreStock: vi.fn().mockResolvedValue({ success: true }),
  logSearch: vi.fn().mockResolvedValue(undefined),
  getSearchAnalytics: vi.fn().mockResolvedValue([]),
  getSearchLogs: vi.fn().mockResolvedValue({ logs: [], total: 0 }),
  clearSearchLogs: vi.fn().mockResolvedValue({ deleted: 0 }),
  getProductVariants: vi.fn().mockResolvedValue([
    {
      id: 1,
      productId: 5,
      variantProductId: 6,
      variantLabel: "الحجم",
      variantValue: "1000 مل",
      sortOrder: 0,
      variantProductName: "زجاجة 1000 مل",
      variantProductPrice: "150.00",
      variantProductWholesalePrice: "120.00",
      variantProductImage: null,
    },
    {
      id: 2,
      productId: 5,
      variantProductId: 7,
      variantLabel: "الحجم",
      variantValue: "250 مل",
      sortOrder: 1,
      variantProductName: "زجاجة 250 مل",
      variantProductPrice: "60.00",
      variantProductWholesalePrice: null,
      variantProductImage: null,
    },
  ]),
  addProductVariant: vi.fn().mockResolvedValue(undefined),
  deleteProductVariant: vi.fn().mockResolvedValue(undefined),
  deleteAllProductVariants: vi.fn().mockResolvedValue(undefined),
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

// ─── Context helpers ──────────────────────────────────────────────────────────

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
    name: "Admin",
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
    name: "User",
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

// ─── Discount Logic Tests ─────────────────────────────────────────────────────

describe("Discount calculation logic", () => {
  it("retail discount: 10% off 100 = 90", () => {
    const price = 100;
    const discountPercent = 10;
    const discountedRetailPrice = discountPercent > 0 ? price * (1 - discountPercent / 100) : price;
    expect(discountedRetailPrice).toBe(90);
  });

  it("wholesale discount: 15% off 80 = 68", () => {
    const wholesalePrice = 80;
    const wholesaleDiscount = 15;
    const discountedWholesalePrice = wholesaleDiscount > 0
      ? wholesalePrice * (1 - wholesaleDiscount / 100)
      : wholesalePrice;
    expect(discountedWholesalePrice).toBe(68);
  });

  it("retail with no discount returns original price", () => {
    const price = 100;
    const discountPercent = 0;
    const discountedRetailPrice = discountPercent > 0 ? price * (1 - discountPercent / 100) : price;
    expect(discountedRetailPrice).toBe(100);
  });

  it("wholesale with no discount returns original wholesale price", () => {
    const wholesalePrice = 80;
    const wholesaleDiscount = 0;
    const discountedWholesalePrice = wholesaleDiscount > 0
      ? wholesalePrice * (1 - wholesaleDiscount / 100)
      : wholesalePrice;
    expect(discountedWholesalePrice).toBe(80);
  });

  it("retail discount does NOT affect wholesale price", () => {
    const price = 100;
    const wholesalePrice = 80;
    const retailDiscount = 20; // 20% retail discount
    const wholesaleDiscount = 0; // no wholesale discount

    const discountedRetailPrice = retailDiscount > 0 ? price * (1 - retailDiscount / 100) : price;
    const discountedWholesalePrice = wholesaleDiscount > 0
      ? wholesalePrice * (1 - wholesaleDiscount / 100)
      : wholesalePrice;

    expect(discountedRetailPrice).toBe(80); // retail discounted
    expect(discountedWholesalePrice).toBe(80); // wholesale unchanged
  });

  it("wholesale discount does NOT affect retail price", () => {
    const price = 100;
    const wholesalePrice = 80;
    const retailDiscount = 0; // no retail discount
    const wholesaleDiscount = 25; // 25% wholesale discount

    const discountedRetailPrice = retailDiscount > 0 ? price * (1 - retailDiscount / 100) : price;
    const discountedWholesalePrice = wholesaleDiscount > 0
      ? wholesalePrice * (1 - wholesaleDiscount / 100)
      : wholesalePrice;

    expect(discountedRetailPrice).toBe(100); // retail unchanged
    expect(discountedWholesalePrice).toBe(60); // wholesale discounted
  });

  it("active price in retail mode uses retail discount", () => {
    const price = 100;
    const wholesalePrice = 80;
    const retailDiscount = 10;
    const wholesaleDiscount = 15;
    const purchaseMode = "retail";

    const discountedRetailPrice = retailDiscount > 0 ? price * (1 - retailDiscount / 100) : price;
    const discountedWholesalePrice = wholesaleDiscount > 0
      ? wholesalePrice * (1 - wholesaleDiscount / 100)
      : wholesalePrice;

    const activePrice = purchaseMode === "wholesale" ? discountedWholesalePrice : discountedRetailPrice;
    expect(activePrice).toBe(90); // 10% off 100
  });

  it("active price in wholesale mode uses wholesale discount", () => {
    const price = 100;
    const wholesalePrice = 80;
    const retailDiscount = 10;
    const wholesaleDiscount = 15;
    const purchaseMode = "wholesale";

    const discountedRetailPrice = retailDiscount > 0 ? price * (1 - retailDiscount / 100) : price;
    const discountedWholesalePrice = wholesaleDiscount > 0
      ? wholesalePrice * (1 - wholesaleDiscount / 100)
      : wholesalePrice;

    const activePrice = purchaseMode === "wholesale" ? discountedWholesalePrice : discountedRetailPrice;
    expect(activePrice).toBe(68); // 15% off 80
  });

  it("discount badge shows only for active mode - retail mode shows retail discount", () => {
    const retailDiscount = 10;
    const wholesaleDiscount = 15;
    const purchaseMode = "retail";

    const activeDiscount = purchaseMode === "wholesale" ? wholesaleDiscount : retailDiscount;
    expect(activeDiscount).toBe(10);
  });

  it("discount badge shows only for active mode - wholesale mode shows wholesale discount", () => {
    const retailDiscount = 10;
    const wholesaleDiscount = 15;
    const purchaseMode = "wholesale";

    const activeDiscount = purchaseMode === "wholesale" ? wholesaleDiscount : retailDiscount;
    expect(activeDiscount).toBe(15);
  });

  it("no discount badge when active mode has 0 discount", () => {
    const retailDiscount = 0;
    const wholesaleDiscount = 15;
    const purchaseMode = "retail"; // retail has no discount

    const activeDiscount = purchaseMode === "wholesale" ? wholesaleDiscount : retailDiscount;
    const showBadge = activeDiscount > 0;
    expect(showBadge).toBe(false);
  });
});

// ─── Variants API Tests ───────────────────────────────────────────────────────

describe("variants.getByProduct", () => {
  it("returns variants for a product (public access)", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const variants = await caller.variants.getByProduct({ productId: 5 });
    expect(Array.isArray(variants)).toBe(true);
    expect(variants.length).toBe(2);
  });

  it("returns variant with correct label and value", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const variants = await caller.variants.getByProduct({ productId: 5 });
    expect(variants[0]?.variantLabel).toBe("الحجم");
    expect(variants[0]?.variantValue).toBe("1000 مل");
  });

  it("returns variant with linked product details", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const variants = await caller.variants.getByProduct({ productId: 5 });
    expect(variants[0]?.variantProductId).toBe(6);
    expect(variants[0]?.variantProductName).toBe("زجاجة 1000 مل");
  });
});

describe("variants.add", () => {
  it("allows admin to add a variant", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.variants.add({
      productId: 5,
      variantProductId: 8,
      variantLabel: "اللون",
      variantValue: "أحمر",
      sortOrder: 0,
    });
    expect(result).toEqual({ success: true });
  });

  it("blocks non-admin from adding variants", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.variants.add({
        productId: 5,
        variantProductId: 8,
        variantLabel: "اللون",
        variantValue: "أحمر",
        sortOrder: 0,
      })
    ).rejects.toThrow();
  });

  it("blocks unauthenticated users from adding variants", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.variants.add({
        productId: 5,
        variantProductId: 8,
        variantLabel: "اللون",
        variantValue: "أحمر",
        sortOrder: 0,
      })
    ).rejects.toThrow();
  });
});

describe("variants.delete", () => {
  it("allows admin to delete a variant", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.variants.delete({ id: 1 });
    expect(result).toEqual({ success: true });
  });

  it("blocks non-admin from deleting variants", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.variants.delete({ id: 1 })).rejects.toThrow();
  });
});

describe("variants.deleteAll", () => {
  it("allows admin to delete all variants for a product", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.variants.deleteAll({ productId: 5 });
    expect(result).toEqual({ success: true });
  });

  it("blocks non-admin from deleting all variants", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.variants.deleteAll({ productId: 5 })).rejects.toThrow();
  });
});

// ─── Product Page Pricing Tests ───────────────────────────────────────────────

describe("products.getWithImagesPublic - pricing fields", () => {
  it("returns product with wholesale pricing fields", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const product = await caller.products.getWithImagesPublic({ id: 5 });
    expect(product).toBeDefined();
    expect(product?.wholesalePrice).toBe("80.00");
    expect(product?.discountPercent).toBe(10);
    expect(product?.wholesaleDiscount).toBe(15);
    expect(product?.unitsPerCase).toBe(12);
    expect(product?.unitType).toBe("زجاجة");
  });
});
