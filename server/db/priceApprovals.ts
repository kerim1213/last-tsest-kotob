import { eq, and, desc, inArray } from "drizzle-orm";
import { getDb } from "../db";
import {
  priceApprovalRequests,
  priceApprovals,
  InsertPriceApprovalRequest,
} from "../../drizzle/schema";

// Submit a new price activation request
export async function createPriceApprovalRequest(data: InsertPriceApprovalRequest) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(priceApprovalRequests).values(data);
}

// Get all requests (for admin panel)
export async function getAllPriceApprovalRequests() {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(priceApprovalRequests)
    .orderBy(desc(priceApprovalRequests.createdAt));
}

// Get a single request by id
export async function getPriceApprovalRequestById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db
    .select()
    .from(priceApprovalRequests)
    .where(eq(priceApprovalRequests.id, id));
  return rows[0] ?? null;
}

// Update request status (approve / reject)
export async function updatePriceApprovalRequestStatus(
  id: number,
  status: "approved" | "rejected",
  reviewedBy: number
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db
    .update(priceApprovalRequests)
    .set({ status, reviewedBy, reviewedAt: new Date() })
    .where(eq(priceApprovalRequests.id, id));
}

// Grant price access to a user for specific category IDs
export async function grantPriceAccess(
  userId: number,
  categoryIds: number[],
  grantedBy: number,
  requestId?: number
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  for (const categoryId of categoryIds) {
    // Check if already exists
    const existing = await db
      .select()
      .from(priceApprovals)
      .where(
        and(
          eq(priceApprovals.userId, userId),
          eq(priceApprovals.categoryId, categoryId)
        )
      );
    if (existing.length > 0) {
      // Re-activate if revoked
      await db
        .update(priceApprovals)
        .set({ isActive: 1, grantedBy, requestId: requestId ?? null })
        .where(
          and(
            eq(priceApprovals.userId, userId),
            eq(priceApprovals.categoryId, categoryId)
          )
        );
    } else {
      await db.insert(priceApprovals).values({
        userId,
        categoryId,
        grantedBy,
        requestId: requestId ?? null,
        isActive: 1,
      });
    }
  }
}

// Revoke price access for specific categories
export async function revokePriceAccess(userId: number, categoryIds: number[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  for (const categoryId of categoryIds) {
    await db
      .update(priceApprovals)
      .set({ isActive: 0 })
      .where(
        and(
          eq(priceApprovals.userId, userId),
          eq(priceApprovals.categoryId, categoryId)
        )
      );
  }
}

// Get all active approvals for a user (returns list of categoryIds)
export async function getUserPriceApprovals(userId: number): Promise<number[]> {
  const db = await getDb();
  if (!db) return [];
  const rows = await db
    .select({ categoryId: priceApprovals.categoryId })
    .from(priceApprovals)
    .where(
      and(eq(priceApprovals.userId, userId), eq(priceApprovals.isActive, 1))
    );
  return rows.map((r) => r.categoryId);
}

// Get all approvals per user (for admin panel)
export async function getAllPriceApprovals() {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(priceApprovals)
    .orderBy(desc(priceApprovals.createdAt));
}
