import { describe, expect, it } from "vitest";
import {
  hasPermission,
  ALL_PERMISSIONS,
  PERMISSIONS_BY_CATEGORY,
  DANGEROUS_PERMISSIONS,
} from "../shared/permissions";

// ─── Unit tests for shared permissions helpers ────────────────────────────────

describe("hasPermission", () => {
  it("returns true when permission is in the list", () => {
    expect(hasPermission(["orders.view", "products.view"], "orders.view")).toBe(true);
  });

  it("returns false when permission is NOT in the list", () => {
    expect(hasPermission(["orders.view"], "products.delete")).toBe(false);
  });

  it("returns false for empty permissions list", () => {
    expect(hasPermission([], "orders.view")).toBe(false);
  });

  it("is case-sensitive", () => {
    expect(hasPermission(["orders.view"], "Orders.View")).toBe(false);
  });
});

describe("ALL_PERMISSIONS", () => {
  it("contains at least 10 permissions", () => {
    expect(ALL_PERMISSIONS.length).toBeGreaterThanOrEqual(10);
  });

  it("every permission has required fields", () => {
    for (const perm of ALL_PERMISSIONS) {
      expect(perm.key).toBeTruthy();
      expect(perm.label).toBeTruthy();
      expect(perm.category).toBeTruthy();
      expect(typeof perm.isDangerous).toBe("boolean");
    }
  });

  it("all permission keys are unique", () => {
    const keys = ALL_PERMISSIONS.map((p) => p.key);
    const uniqueKeys = new Set(keys);
    expect(uniqueKeys.size).toBe(keys.length);
  });

  it("dangerous permissions are flagged correctly", () => {
    const dangerous = ALL_PERMISSIONS.filter((p) => p.isDangerous);
    expect(dangerous.length).toBeGreaterThan(0);
    // Known dangerous ones
    expect(dangerous.some((p) => p.key === "products.delete")).toBe(true);
    expect(dangerous.some((p) => p.key === "orders.cancel")).toBe(true);
    expect(dangerous.some((p) => p.key === "staff.manage")).toBe(true);
  });

  it("normal permissions are NOT flagged as dangerous", () => {
    const normal = ALL_PERMISSIONS.filter((p) => !p.isDangerous);
    expect(normal.length).toBeGreaterThan(0);
    expect(normal.some((p) => p.key === "orders.view")).toBe(true);
    expect(normal.some((p) => p.key === "products.view")).toBe(true);
  });
});

describe("PERMISSIONS_BY_CATEGORY", () => {
  it("groups permissions by category", () => {
    expect(PERMISSIONS_BY_CATEGORY.length).toBeGreaterThan(0);
    for (const group of PERMISSIONS_BY_CATEGORY) {
      expect(group.category).toBeTruthy();
      expect(Array.isArray(group.permissions)).toBe(true);
      expect(group.permissions.length).toBeGreaterThan(0);
    }
  });

  it("includes all permissions across categories", () => {
    const allFromCategories = PERMISSIONS_BY_CATEGORY.flatMap((g) => g.permissions);
    expect(allFromCategories.length).toBe(ALL_PERMISSIONS.length);
  });

  it("has المنتجات category with product permissions", () => {
    const productsCat = PERMISSIONS_BY_CATEGORY.find((g) => g.category === "المنتجات");
    expect(productsCat).toBeDefined();
    expect(productsCat!.permissions.some((p) => p.key === "products.view")).toBe(true);
  });

  it("has الطلبات category with order permissions", () => {
    const ordersCat = PERMISSIONS_BY_CATEGORY.find((g) => g.category === "الطلبات");
    expect(ordersCat).toBeDefined();
    expect(ordersCat!.permissions.some((p) => p.key === "orders.view")).toBe(true);
  });
});

describe("DANGEROUS_PERMISSIONS", () => {
  it("is an array of strings", () => {
    expect(Array.isArray(DANGEROUS_PERMISSIONS)).toBe(true);
    expect(DANGEROUS_PERMISSIONS.every((p) => typeof p === "string")).toBe(true);
  });

  it("contains known dangerous permission keys", () => {
    expect(DANGEROUS_PERMISSIONS).toContain("products.delete");
    expect(DANGEROUS_PERMISSIONS).toContain("orders.cancel");
    expect(DANGEROUS_PERMISSIONS).toContain("staff.manage");
    expect(DANGEROUS_PERMISSIONS).toContain("reports.view_sales");
  });

  it("does NOT contain normal permissions", () => {
    expect(DANGEROUS_PERMISSIONS).not.toContain("orders.view");
    expect(DANGEROUS_PERMISSIONS).not.toContain("products.view");
  });
});

// ─── Permission scenarios ─────────────────────────────────────────────────────

describe("Staff permission scenarios", () => {
  const orderStaffPermissions = ["orders.view", "orders.update_status", "orders.print_invoice"];
  const productStaffPermissions = ["products.view", "products.create", "products.edit"];
  const fullStaffPermissions = [...orderStaffPermissions, ...productStaffPermissions];

  it("order staff can view orders", () => {
    expect(hasPermission(orderStaffPermissions, "orders.view")).toBe(true);
  });

  it("order staff cannot delete products", () => {
    expect(hasPermission(orderStaffPermissions, "products.delete")).toBe(false);
  });

  it("product staff can create products", () => {
    expect(hasPermission(productStaffPermissions, "products.create")).toBe(true);
  });

  it("product staff cannot cancel orders", () => {
    expect(hasPermission(productStaffPermissions, "orders.cancel")).toBe(false);
  });

  it("full staff can do both order and product operations", () => {
    expect(hasPermission(fullStaffPermissions, "orders.view")).toBe(true);
    expect(hasPermission(fullStaffPermissions, "products.edit")).toBe(true);
  });

  it("no staff can manage other staff without explicit permission", () => {
    expect(hasPermission(fullStaffPermissions, "staff.manage")).toBe(false);
  });

  it("staff with staff.manage permission can manage staff", () => {
    const managerPermissions = [...fullStaffPermissions, "staff.manage"];
    expect(hasPermission(managerPermissions, "staff.manage")).toBe(true);
  });
});
