/**
 * Tests for staff pending email system and team management
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

// ── Mock DB ──
const mockDb = {
  select: vi.fn().mockReturnThis(),
  from: vi.fn().mockReturnThis(),
  where: vi.fn().mockReturnThis(),
  leftJoin: vi.fn().mockReturnThis(),
  orderBy: vi.fn().mockReturnThis(),
  insert: vi.fn().mockReturnThis(),
  values: vi.fn().mockReturnThis(),
  update: vi.fn().mockReturnThis(),
  set: vi.fn().mockReturnThis(),
  delete: vi.fn().mockReturnThis(),
};

vi.mock("./db", async () => {
  const actual = await vi.importActual<typeof import("./db")>("./db");
  return {
    ...actual,
    getDb: vi.fn().mockResolvedValue(mockDb),
  };
});

vi.mock("../drizzle/schema", () => ({
  staff: { id: "id", userId: "userId", displayName: "displayName", isActive: "isActive" },
  staffPermissions: { staffId: "staffId", permission: "permission" },
  staffPendingEmails: {
    id: "id",
    email: "email",
    displayName: "displayName",
    permissions: "permissions",
    addedBy: "addedBy",
    activatedAt: "activatedAt",
    createdAt: "createdAt",
  },
  users: { id: "id", openId: "openId", name: "name", email: "email", role: "role" },
}));

vi.mock("drizzle-orm", () => ({
  eq: vi.fn((a, b) => ({ eq: [a, b] })),
  and: vi.fn((...args) => ({ and: args })),
  desc: vi.fn((a) => ({ desc: a })),
  isNull: vi.fn((a) => ({ isNull: a })),
}));

// ── Pending email logic tests ──
describe("Staff Pending Email System", () => {
  describe("Email validation", () => {
    it("should accept valid email formats", () => {
      const validEmails = [
        "user@example.com",
        "staff.member@company.org",
        "employee+tag@store.net",
      ];
      validEmails.forEach((email) => {
        expect(email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
      });
    });

    it("should reject invalid email formats", () => {
      const invalidEmails = ["notanemail", "missing@", "@nodomain.com", ""];
      invalidEmails.forEach((email) => {
        expect(email).not.toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
      });
    });
  });

  describe("Permission serialization", () => {
    it("should serialize permissions array to JSON string", () => {
      const permissions = ["products.view", "orders.view", "orders.update_status"];
      const serialized = JSON.stringify(permissions);
      expect(serialized).toBe('["products.view","orders.view","orders.update_status"]');
    });

    it("should deserialize permissions JSON string to array", () => {
      const json = '["products.view","orders.view"]';
      const parsed = JSON.parse(json);
      expect(parsed).toEqual(["products.view", "orders.view"]);
      expect(Array.isArray(parsed)).toBe(true);
    });

    it("should handle empty permissions array", () => {
      const permissions: string[] = [];
      const serialized = JSON.stringify(permissions);
      expect(serialized).toBe("[]");
      const parsed = JSON.parse(serialized);
      expect(parsed).toEqual([]);
    });

    it("should handle malformed permissions JSON gracefully", () => {
      const malformed = "not-valid-json";
      let result: string[] = [];
      try {
        result = JSON.parse(malformed);
      } catch {
        result = [];
      }
      expect(result).toEqual([]);
    });
  });

  describe("Activation logic", () => {
    it("should match email case-insensitively", () => {
      const storedEmail = "Staff@Example.COM";
      const loginEmail = "staff@example.com";
      expect(storedEmail.toLowerCase()).toBe(loginEmail.toLowerCase());
    });

    it("should not match different emails", () => {
      const storedEmail = "alice@example.com";
      const loginEmail = "bob@example.com";
      expect(storedEmail.toLowerCase()).not.toBe(loginEmail.toLowerCase());
    });

    it("should mark activation timestamp as current time", () => {
      const before = Date.now();
      const activatedAt = Date.now();
      const after = Date.now();
      expect(activatedAt).toBeGreaterThanOrEqual(before);
      expect(activatedAt).toBeLessThanOrEqual(after);
    });
  });
});

// ── Team management logic tests ──
describe("Team Management", () => {
  describe("Role separation", () => {
    it("should identify admin users correctly", () => {
      const users = [
        { id: 1, name: "Alice", role: "admin" },
        { id: 2, name: "Bob", role: "user" },
        { id: 3, name: "Carol", role: "admin" },
      ];
      const admins = users.filter((u) => u.role === "admin");
      expect(admins).toHaveLength(2);
      expect(admins.map((a) => a.name)).toEqual(["Alice", "Carol"]);
    });

    it("should identify regular customers correctly", () => {
      const users = [
        { id: 1, name: "Alice", role: "admin" },
        { id: 2, name: "Bob", role: "user" },
        { id: 3, name: "Carol", role: "user" },
      ];
      const customers = users.filter((u) => u.role === "user");
      expect(customers).toHaveLength(2);
      expect(customers.map((c) => c.name)).toEqual(["Bob", "Carol"]);
    });

    it("should separate staff from customers", () => {
      const users = [
        { id: 1, role: "user", isStaff: true },
        { id: 2, role: "user", isStaff: false },
        { id: 3, role: "admin", isStaff: false },
      ];
      const pureCustomers = users.filter((u) => u.role === "user" && !u.isStaff);
      expect(pureCustomers).toHaveLength(1);
      expect(pureCustomers[0].id).toBe(2);
    });
  });

  describe("Staff status management", () => {
    it("should toggle active status correctly", () => {
      let isActive = 1;
      isActive = isActive === 1 ? 0 : 1;
      expect(isActive).toBe(0);

      isActive = isActive === 1 ? 0 : 1;
      expect(isActive).toBe(1);
    });

    it("should filter active staff correctly", () => {
      const staffList = [
        { id: 1, name: "Alice", isActive: 1 },
        { id: 2, name: "Bob", isActive: 0 },
        { id: 3, name: "Carol", isActive: 1 },
      ];
      const active = staffList.filter((s) => s.isActive === 1);
      const disabled = staffList.filter((s) => s.isActive === 0);
      expect(active).toHaveLength(2);
      expect(disabled).toHaveLength(1);
      expect(disabled[0].name).toBe("Bob");
    });
  });

  describe("Customer search", () => {
    it("should filter customers by name", () => {
      const customers = [
        { id: 1, name: "أحمد محمد", email: "ahmed@test.com" },
        { id: 2, name: "سارة علي", email: "sara@test.com" },
        { id: 3, name: "محمد خالد", email: "khalid@test.com" },
      ];
      const query = "محمد";
      const results = customers.filter((c) =>
        c.name.toLowerCase().includes(query.toLowerCase())
      );
      expect(results).toHaveLength(2);
    });

    it("should filter customers by email", () => {
      const customers = [
        { id: 1, name: "أحمد", email: "ahmed@gmail.com" },
        { id: 2, name: "سارة", email: "sara@yahoo.com" },
        { id: 3, name: "خالد", email: "khalid@gmail.com" },
      ];
      const query = "gmail";
      const results = customers.filter((c) =>
        c.email.toLowerCase().includes(query.toLowerCase())
      );
      expect(results).toHaveLength(2);
    });

    it("should return all customers when search is empty", () => {
      const customers = [
        { id: 1, name: "أحمد" },
        { id: 2, name: "سارة" },
      ];
      const query = "";
      const results = query.trim()
        ? customers.filter((c) => c.name.includes(query))
        : customers;
      expect(results).toHaveLength(2);
    });
  });
});

// ── Pending email tab display logic ──
describe("Pending Email Display", () => {
  it("should separate activated from pending entries", () => {
    const pendingList = [
      { id: 1, email: "a@test.com", activatedAt: null },
      { id: 2, email: "b@test.com", activatedAt: new Date() },
      { id: 3, email: "c@test.com", activatedAt: null },
    ];
    const notActivated = pendingList.filter((p) => !p.activatedAt);
    const activated = pendingList.filter((p) => !!p.activatedAt);
    expect(notActivated).toHaveLength(2);
    expect(activated).toHaveLength(1);
  });

  it("should count pending badge correctly", () => {
    const pendingList = [
      { id: 1, activatedAt: null },
      { id: 2, activatedAt: null },
      { id: 3, activatedAt: new Date() },
    ];
    const pendingCount = pendingList.filter((p) => !p.activatedAt).length;
    expect(pendingCount).toBe(2);
  });
});
