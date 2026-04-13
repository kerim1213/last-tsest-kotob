import { getDb } from "./db";
import { staff, staffPermissions, staffPendingEmails, users } from "../drizzle/schema";
import { eq, and, isNull } from "drizzle-orm";

// ── Staff queries ──

export async function getAllStaff() {
  const db = await getDb();
  if (!db) return [];
  const rows = await db
    .select({
      id: staff.id,
      userId: staff.userId,
      displayName: staff.displayName,
      phone: staff.phone,
      isActive: staff.isActive,
      addedBy: staff.addedBy,
      createdAt: staff.createdAt,
      updatedAt: staff.updatedAt,
      // user info
      userOpenId: users.openId,
      userName: users.name,
      userEmail: users.email,
      userRole: users.role,
    })
    .from(staff)
    .leftJoin(users, eq(staff.userId, users.id))
    .orderBy(staff.createdAt);
  return rows;
}

export async function getStaffById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db
    .select()
    .from(staff)
    .where(eq(staff.id, id))
    .limit(1);
  return rows[0] ?? null;
}

export async function getStaffByUserId(userId: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db
    .select()
    .from(staff)
    .where(eq(staff.userId, userId))
    .limit(1);
  return rows[0] ?? null;
}

export async function createStaff(data: {
  userId: number;
  displayName: string;
  phone?: string;
  addedBy: number;
}) {
  const db = await getDb();
  if (!db) throw new Error('DB unavailable');
  const result = await db.insert(staff).values({
    userId: data.userId,
    displayName: data.displayName,
    phone: data.phone ?? null,
    isActive: 1,
    addedBy: data.addedBy,
  });
  return result;
}

export async function updateStaff(id: number, data: {
  displayName?: string;
  phone?: string;
  isActive?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error('DB unavailable');
  return db.update(staff).set(data).where(eq(staff.id, id));
}

export async function deleteStaff(id: number) {
  const db = await getDb();
  if (!db) throw new Error('DB unavailable');
  await db.delete(staffPermissions).where(eq(staffPermissions.staffId, id));
  return db.delete(staff).where(eq(staff.id, id));
}

// ── Permissions queries ──

export async function getStaffPermissions(staffId: number): Promise<string[]> {
  const db = await getDb();
  if (!db) return [];
  const rows = await db
    .select({ permission: staffPermissions.permission })
    .from(staffPermissions)
    .where(eq(staffPermissions.staffId, staffId));
  return rows.map((r: { permission: string }) => r.permission);
}

export async function setStaffPermissions(staffId: number, permissions: string[]) {
  const db = await getDb();
  if (!db) throw new Error('DB unavailable');
  await db.delete(staffPermissions).where(eq(staffPermissions.staffId, staffId));
  if (permissions.length === 0) return;
  await db.insert(staffPermissions).values(
    permissions.map((p) => ({ staffId, permission: p }))
  );
}

export async function addStaffPermission(staffId: number, permission: string) {
  const db = await getDb();
  if (!db) throw new Error('DB unavailable');
  const existing = await db
    .select()
    .from(staffPermissions)
    .where(and(eq(staffPermissions.staffId, staffId), eq(staffPermissions.permission, permission)))
    .limit(1);
  if (existing.length > 0) return;
  await db.insert(staffPermissions).values({ staffId, permission });
}

export async function removeStaffPermission(staffId: number, permission: string) {
  const db = await getDb();
  if (!db) throw new Error('DB unavailable');
  return db
    .delete(staffPermissions)
    .where(and(eq(staffPermissions.staffId, staffId), eq(staffPermissions.permission, permission)));
}

// ── Helper: get all permissions for a userId (for auth checks) ──
export async function getPermissionsForUser(userId: number): Promise<string[]> {
  const staffRow = await getStaffByUserId(userId);
  if (!staffRow || !staffRow.isActive) return [];
  return getStaffPermissions(staffRow.id);
}

// ── Staff Pending Emails (pre-registration by email) ──

export async function getAllPendingEmails() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(staffPendingEmails).orderBy(staffPendingEmails.createdAt);
}

export async function getPendingEmailByEmail(email: string) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db
    .select()
    .from(staffPendingEmails)
    .where(eq(staffPendingEmails.email, email.toLowerCase().trim()))
    .limit(1);
  return rows[0] ?? null;
}

export async function createPendingEmail(data: {
  email: string;
  displayName: string;
  permissions: string[];
  addedBy: number;
}) {
  const db = await getDb();
  if (!db) throw new Error('DB unavailable');
  return db.insert(staffPendingEmails).values({
    email: data.email.toLowerCase().trim(),
    displayName: data.displayName,
    permissions: JSON.stringify(data.permissions),
    addedBy: data.addedBy,
  });
}

export async function deletePendingEmail(id: number) {
  const db = await getDb();
  if (!db) throw new Error('DB unavailable');
  return db.delete(staffPendingEmails).where(eq(staffPendingEmails.id, id));
}

export async function updatePendingEmailPermissions(id: number, permissions: string[]) {
  const db = await getDb();
  if (!db) throw new Error('DB unavailable');
  return db.update(staffPendingEmails)
    .set({ permissions: JSON.stringify(permissions) })
    .where(eq(staffPendingEmails.id, id));
}

/**
 * Called on login: if the user's email matches a pending entry that hasn't been activated yet,
 * automatically create a staff record and mark the pending entry as activated.
 */
export async function activatePendingStaffIfExists(userId: number, email: string | null): Promise<void> {
  if (!email) return;
  const db = await getDb();
  if (!db) return;

  const pending = await getPendingEmailByEmail(email);
  if (!pending || pending.activatedAt !== null) return; // already activated or not found

  // Check not already staff
  const existing = await getStaffByUserId(userId);
  if (existing) {
    // Mark as activated anyway
    await db.update(staffPendingEmails)
      .set({ activatedAt: new Date(), activatedUserId: userId })
      .where(eq(staffPendingEmails.id, pending.id));
    return;
  }

  // Create staff record
  const result = await createStaff({
    userId,
    displayName: pending.displayName,
    addedBy: pending.addedBy,
  });
  const insertId = (result as unknown as [{ insertId: number }])[0].insertId;

  // Assign permissions
  let permissions: string[] = [];
  try { permissions = JSON.parse(pending.permissions); } catch { permissions = []; }
  if (permissions.length > 0) {
    await setStaffPermissions(insertId, permissions);
  }

  // Mark pending entry as activated
  await db.update(staffPendingEmails)
    .set({ activatedAt: new Date(), activatedUserId: userId })
    .where(eq(staffPendingEmails.id, pending.id));

  console.log(`[Staff] Auto-activated staff for email: ${email}, userId: ${userId}`);
}
