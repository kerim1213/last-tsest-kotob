import { eq, asc } from "drizzle-orm";
import { getDb } from "../db";
import { sectionPages, categories } from "../../drizzle/schema";

export async function getAllSectionPages() {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({
      id: sectionPages.id,
      categoryId: sectionPages.categoryId,
      pageTitle: sectionPages.pageTitle,
      slug: sectionPages.slug,
      heroTitle: sectionPages.heroTitle,
      heroSubtitle: sectionPages.heroSubtitle,
      heroImageUrl: sectionPages.heroImageUrl,
      description: sectionPages.description,
      isVisible: sectionPages.isVisible,
      seoTitle: sectionPages.seoTitle,
      seoDescription: sectionPages.seoDescription,
      sortOrder: sectionPages.sortOrder,
      createdAt: sectionPages.createdAt,
      updatedAt: sectionPages.updatedAt,
      categoryName: categories.name,
      categorySlug: categories.slug,
    })
    .from(sectionPages)
    .leftJoin(categories, eq(sectionPages.categoryId, categories.id))
    .orderBy(asc(sectionPages.sortOrder));
}

export async function getVisibleSectionPages() {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({
      id: sectionPages.id,
      categoryId: sectionPages.categoryId,
      pageTitle: sectionPages.pageTitle,
      slug: sectionPages.slug,
      heroTitle: sectionPages.heroTitle,
      heroSubtitle: sectionPages.heroSubtitle,
      heroImageUrl: sectionPages.heroImageUrl,
      description: sectionPages.description,
      sortOrder: sectionPages.sortOrder,
      categoryName: categories.name,
      categorySlug: categories.slug,
    })
    .from(sectionPages)
    .leftJoin(categories, eq(sectionPages.categoryId, categories.id))
    .where(eq(sectionPages.isVisible, 1))
    .orderBy(asc(sectionPages.sortOrder));
}

export async function getSectionPageBySlug(slug: string) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db
    .select({
      id: sectionPages.id,
      categoryId: sectionPages.categoryId,
      pageTitle: sectionPages.pageTitle,
      slug: sectionPages.slug,
      heroTitle: sectionPages.heroTitle,
      heroSubtitle: sectionPages.heroSubtitle,
      heroImageUrl: sectionPages.heroImageUrl,
      description: sectionPages.description,
      isVisible: sectionPages.isVisible,
      seoTitle: sectionPages.seoTitle,
      seoDescription: sectionPages.seoDescription,
      sortOrder: sectionPages.sortOrder,
      categoryName: categories.name,
      categorySlug: categories.slug,
    })
    .from(sectionPages)
    .leftJoin(categories, eq(sectionPages.categoryId, categories.id))
    .where(eq(sectionPages.slug, slug))
    .limit(1);
  return rows[0] ?? null;
}

export async function createSectionPage(data: {
  categoryId: number;
  pageTitle: string;
  slug: string;
  heroTitle?: string | null;
  heroSubtitle?: string | null;
  heroImageUrl?: string | null;
  description?: string | null;
  isVisible?: number;
  seoTitle?: string | null;
  seoDescription?: string | null;
  sortOrder?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(sectionPages).values(data);
}

export async function updateSectionPage(
  id: number,
  data: Partial<{
    pageTitle: string;
    slug: string;
    heroTitle: string | null;
    heroSubtitle: string | null;
    heroImageUrl: string | null;
    description: string | null;
    isVisible: number;
    seoTitle: string | null;
    seoDescription: string | null;
    sortOrder: number;
  }>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(sectionPages).set(data).where(eq(sectionPages.id, id));
}

export async function deleteSectionPage(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(sectionPages).where(eq(sectionPages.id, id));
}
