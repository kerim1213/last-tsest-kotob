import { z } from "zod";
import { sendNewOrderEmail } from "./email";
import { TRPCError } from "@trpc/server";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import {
  getAllProducts,
  getProductsByCategorySlug,
  getAllProductsAdmin,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  searchProducts,
  createOrder,
  getAllOrders,
  getOrderById,
  getOrderByNumber,
  updateOrderStatus,
  getOrderStats,
  getProductImages,
  addProductImage,
  deleteProductImage,
  reorderProductImages,
  getProductWithImages,
  getAllProductsWithImages,
  confirmOrderAndDeductStock,
  getOrdersByPhone,
  getOrdersByUserId,
  deleteOrder,
  getAllUsers,
  updateUserRole,
  deleteUserById,
  getUserById,
  updateUserPhone,
  getGuestCustomers,
  getAllCategories, getAllCategoriesAdmin,
  getCategoryById,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategoryById,
  reorderCategories,
  deleteCategoryByName,
  updateCategoryIcon,
  returnOrderAndRestoreStock,
  logSearch,
  getSearchAnalytics,
  getSearchLogs,
  clearSearchLogs,
  getProductVariants,
  addProductVariant,
  deleteProductVariant,
  deleteAllProductVariants,
  reorderProducts,
  getStoreSetting,
  setStoreSetting,
  getCategoryAttributes,
  getCategoryAttributesAdmin,
  createCategoryAttribute,
  updateCategoryAttribute,
  deleteCategoryAttribute,
  reorderCategoryAttributes,
  getProductAttributeValues,
  getProductsAttributeValues,
  upsertProductAttributeValue,
  bulkUpsertProductAttributeValues,
  deleteProductAttributeValues,
  getAttributeDistinctValues,
  getShippingCompanies,
  getAllShippingCompaniesAdmin,
  addShippingCompany,
  deleteShippingCompany,
  toggleShippingCompany,
  getPaymentCompanies,
  getAllPaymentCompaniesAdmin,
  addPaymentCompany,
  deletePaymentCompany,
  togglePaymentCompany,
  getAllSiteContent,
  getSiteContent,
  setSiteContentBulk,
  getSiteContentDefaults,
} from "./db";
import { generateOrderPDF, generateWhatsAppLink } from "./pdfGenerator";
import { notifyOwner } from "./_core/notification";
import {
  getAllStaff,
  getStaffById,
  getStaffByUserId,
  createStaff,
  updateStaff,
  deleteStaff,
  getStaffPermissions,
  setStaffPermissions,
  addStaffPermission,
  removeStaffPermission,
  getAllPendingEmails,
  createPendingEmail,
  deletePendingEmail,
  updatePendingEmailPermissions,
} from "./db-staff";
import { ALL_PERMISSIONS } from "../shared/permissions";
import path from "path";
import fs from "fs";
import {
  createPriceApprovalRequest,
  getAllPriceApprovalRequests,
  getPriceApprovalRequestById,
  updatePriceApprovalRequestStatus,
  grantPriceAccess,
  revokePriceAccess,
  getUserPriceApprovals,
  getAllPriceApprovals,
} from "./db/priceApprovals";
import {
  getAllSectionPages,
  getVisibleSectionPages,
  getSectionPageBySlug,
  createSectionPage,
  updateSectionPage,
  deleteSectionPage,
} from "./db/sectionPages";
import {
  getAllBlogPostsAdmin,
  getPublishedBlogPosts,
  getBlogPostBySlug,
  getBlogPostById,
  createBlogPost,
  updateBlogPost,
  deleteBlogPost,
  incrementBlogPostViews,
} from "./db/blogPosts";
import { eq, lt, lte } from "drizzle-orm";
import { products } from "../drizzle/schema";
import { getDb } from "./db";

// Admin procedure middleware
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

// Staff procedure: allows admin OR active staff with a specific permission
function staffProcedure(permission: string) {
  return protectedProcedure.use(async ({ ctx, next }) => {
    if (ctx.user.role === "admin") return next({ ctx });
    const member = await getStaffByUserId(ctx.user.id);
    if (!member || !member.isActive) {
      throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح" });
    }
    const perms = await getStaffPermissions(member.id);
    if (!perms.includes(permission)) {
      throw new TRPCError({ code: "FORBIDDEN", message: `تحتاج إذن: ${permission}` });
    }
    return next({ ctx });
  });
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ===== Products =====
  products: router({
    list: publicProcedure
      .input(z.object({
        category: z.string().optional(),
        categoryId: z.number().optional(),
      }).optional())
      .query(async ({ input }) => {
        return getAllProducts(input?.category, input?.categoryId);
      }),

    // Get products by category slug (includes breadcrumb + subcategories)
    listBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return getProductsByCategorySlug(input.slug);
      }),

    listAdmin: staffProcedure("products.view").query(async () => {
      return getAllProductsWithImages();
    }),

    getLowStock: staffProcedure("products.view")
      .input(z.object({ threshold: z.number().default(100) }).optional())
      .query(async ({ input }) => {
        const threshold = input?.threshold ?? 100;
        const db = await getDb();
        if (!db) return [];
        const lowStockProducts = await db
          .select({ id: products.id, name: products.name, stock: products.stock, isActive: products.isActive })
          .from(products)
          .where(lte(products.stock, threshold));
        return lowStockProducts;
      }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return getProductById(input.id);
      }),

    // Public: get product with all images (for product detail page)
    getWithImagesPublic: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return getProductWithImages(input.id);
      }),

    // Search products
    search: publicProcedure
      .input(z.object({ keyword: z.string().min(1) }))
      .query(async ({ input, ctx }) => {
        const results = await searchProducts(input.keyword);
        // Log search asynchronously
        logSearch(input.keyword, results.length, ctx.user?.id).catch(() => {});
        return results;
      }),

    create: staffProcedure("products.create")
      .input(
        z.object({
          name: z.string().min(1),
          description: z.string().optional(),
          price: z.string(),
          wholesalePrice: z.string().optional(),
          unitsPerCase: z.number().optional(),
          unitType: z.string().optional(),
          category: z.string().min(1),
          categoryId: z.number().optional().nullable(),
          imageUrl: z.string().optional(),
          stock: z.number().default(100),
          unit: z.string().default("قطعة"),
          discountPercent: z.number().min(0).max(99).default(0),
          wholesaleDiscount: z.number().min(0).max(99).default(0),
          weight: z.string().optional(),
          isNew: z.number().min(0).max(1).default(0),
        })
      )
      .mutation(async ({ input }) => {
        await createProduct({
          name: input.name,
          description: input.description,
          price: input.price,
          wholesalePrice: input.wholesalePrice ?? null,
          unitsPerCase: input.unitsPerCase ?? 1,
          unitType: input.unitType ?? "قطعة",
          category: input.category,
          categoryId: input.categoryId ?? null,
          imageUrl: input.imageUrl,
          stock: input.stock,
          unit: input.unit,
          isActive: 1,
          discountPercent: input.discountPercent,
          wholesaleDiscount: input.wholesaleDiscount,
          weight: input.weight ?? null,
          isNew: input.isNew ?? 0,
        });
        return { success: true };
      }),

    update: staffProcedure("products.edit")
      .input(
        z.object({
          id: z.number(),
          name: z.string().min(1).optional(),
          description: z.string().optional(),
          price: z.string().optional(),
          wholesalePrice: z.string().optional().nullable(),
          unitsPerCase: z.number().optional(),
          unitType: z.string().optional(),
          category: z.string().min(1).optional(),
          imageUrl: z.string().optional(),
          stock: z.number().optional(),
          unit: z.string().optional(),
          isActive: z.number().optional(),
          discountPercent: z.number().min(0).max(99).optional(),
          wholesaleDiscount: z.number().min(0).max(99).optional(),
          weight: z.string().optional().nullable(),
          isNew: z.number().min(0).max(1).optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const { id, ...rawData } = input;
        // Normalize empty strings to null for nullable fields
        const data = {
          ...rawData,
          wholesalePrice: rawData.wholesalePrice === "" ? null : rawData.wholesalePrice,
          weight: rawData.weight === "" ? null : rawData.weight,
        };
        // Block price changes without products.edit_price permission
        const priceFields = ["price", "wholesalePrice", "discountPercent", "wholesaleDiscount"];
        const isChangingPrice = priceFields.some((f) => f in data && data[f as keyof typeof data] !== undefined);
        if (isChangingPrice && ctx.user.role !== "admin") {
          const member = await getStaffByUserId(ctx.user.id);
          if (member) {
            const perms = await getStaffPermissions(member.id);
            if (!perms.includes("products.edit_price")) {
              throw new TRPCError({ code: "FORBIDDEN", message: "تعديل الأسعار يتطلب صلاحية خاصة" });
            }
          }
        }
        await updateProduct(id, data as any);
        return { success: true };
      }),

    delete: staffProcedure("products.delete")
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteProduct(input.id);
        return { success: true };
      }),

    getWithImages: staffProcedure("products.view")
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return getProductWithImages(input.id);
      }),

    listWithImages: publicProcedure
      .input(z.object({ category: z.string().optional(), categoryId: z.number().optional() }).optional())
      .query(async ({ input }) => {
        const prods = await getAllProductsWithImages();
        const active = prods.filter(p => p.isActive === 1);
        let filtered = active;
        if (input?.categoryId) {
          // جلب جميع الفئات الفرعية للفئة المختارة (recursive)
          const allCats = await getAllCategoriesAdmin();
          const getDescendants = (parentId: number): number[] => {
            const children = allCats.filter(c => c.parentId === parentId).map(c => c.id);
            return [parentId, ...children.flatMap(id => getDescendants(id))];
          };
          const validIds = getDescendants(input.categoryId);
          filtered = active.filter(p => p.categoryId != null && validIds.includes(Number(p.categoryId)));
        } else if (input?.category && input.category !== 'all') {
          filtered = active.filter(p => p.category === input.category);
        }
        // Attach variants to each product
        const withVariants = await Promise.all(
          filtered.map(async (p) => {
            const variants = await getProductVariants(p.id);
            return { ...p, variants };
          })
        );
        return withVariants;
      }),

    // Image management
    getImages: staffProcedure("products.view")
      .input(z.object({ productId: z.number() }))
      .query(async ({ input }) => {
        return getProductImages(input.productId);
      }),

    deleteImage: staffProcedure("products.edit")
      .input(z.object({ imageId: z.number(), filename: z.string().optional() }))
      .mutation(async ({ input }) => {
        if (input.filename) {
          const uploadsBase = process.env.UPLOADS_BASE_DIR || path.join(process.cwd(), "server", "uploads");
          const filePath = path.join(uploadsBase, "images", input.filename);
          if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        }
        await deleteProductImage(input.imageId);
        return { success: true };
      }),

    reorderImages: staffProcedure("products.edit")
      .input(z.object({ productId: z.number(), imageIds: z.array(z.number()) }))
      .mutation(async ({ input }) => {
        await reorderProductImages(input.productId, input.imageIds);
        return { success: true };
      }),

    addImageUrl: staffProcedure("products.edit")
      .input(z.object({ productId: z.number(), imageUrl: z.string(), sortOrder: z.number().optional() }))
      .mutation(async ({ input }) => {
        await addProductImage({
          productId: input.productId,
          imageUrl: input.imageUrl,
          sortOrder: input.sortOrder ?? 0,
        });
        return { success: true };
      }),
  }),

  // ===== Orders =====
  orders: router({
    create: publicProcedure
      .input(
        z.object({
          customerName: z.string().min(1),
          phone: z.string().min(1),
          address: z.string().optional().default(""),
          governorate: z.string().optional(),
          shippingCompany: z.string().optional(),
          paymentMethod: z.string().optional(),
          orderType: z.enum(["retail", "wholesale"]).default("retail"),
          notes: z.string().optional(),
          items: z.array(
            z.object({
              productId: z.number(),
              productName: z.string(),
              quantity: z.number().min(1),
              price: z.string(),
              subtotal: z.string(),
              orderType: z.enum(["retail", "wholesale"]).default("retail"),
            })
          ),
          total: z.string(),
          origin: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const orderNumber = `KTP-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

        const order = await createOrder(
          {
            orderNumber,
            customerName: input.customerName,
            phone: input.phone,
            address: input.address,
            governorate: input.governorate,
            shippingCompany: input.shippingCompany,
            paymentMethod: input.paymentMethod,
            orderType: input.orderType,
            notes: input.notes,
            total: input.total,
            status: "pending",
            whatsappSent: 0,
            userId: ctx.user?.id ?? null,
          },
          input.items.map((item) => ({
            orderId: 0,
            productId: item.productId,
            productName: item.productName,
            quantity: item.quantity,
            price: item.price,
            subtotal: item.subtotal,
            orderType: item.orderType,
          }))
        );

        if (!order) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to create order" });

        // If user is logged in, always update phone from this order (keeps it up to date)
        if (ctx.user?.id && input.phone) {
          try {
            await updateUserPhone(ctx.user.id, input.phone);
          } catch (e) {
            console.error("Failed to save phone to user profile:", e);
          }
        }

        // Build full invoice URL using origin from frontend
        const origin = input.origin || "";
        const invoiceUrl = origin ? `${origin}/invoice/${orderNumber}` : "";

        // Generate PDF
        const orderWithItems = await getOrderById(order.id);
        if (orderWithItems) {
          try {
            const waLink = generateWhatsAppLink({ ...orderWithItems } as any, invoiceUrl);
            const pdfBuffer = await generateOrderPDF(orderWithItems as any, waLink);
            const uploadsBase = process.env.UPLOADS_BASE_DIR || path.join(process.cwd(), "server", "uploads");
            const pdfDir = path.join(uploadsBase, "invoices");
            if (!fs.existsSync(pdfDir)) fs.mkdirSync(pdfDir, { recursive: true });
            const pdfPath = path.join(pdfDir, `invoice-${orderNumber}.pdf`);
            fs.writeFileSync(pdfPath, pdfBuffer);

            // Notify admin via Manus notification
            await notifyOwner({
              title: `🛍️ طلب جديد: ${orderNumber}`,
              content: `عميل: ${input.customerName}\nهاتف: ${input.phone}\nالمحافظة: ${input.governorate || '-'}\nطريقة الشحن: ${input.shippingCompany || '-'}\nطريقة الدفع: ${input.paymentMethod || '-'}\nنوع الطلب: ${input.orderType === 'wholesale' ? 'جملة' : 'مفرق'}\nالإجمالي: ${input.total} SYP\nالعنوان: ${input.address || '-'}\nرابط الفاتورة: ${invoiceUrl}`,
            });
            // Send email notification to admin
            sendNewOrderEmail({
              orderNumber,
              customerName: input.customerName,
              phone: input.phone,
              governorate: input.governorate || '-',
              address: input.address || '-',
              notes: input.notes,
              items: input.items.map((item) => ({
                name: item.productName,
                quantity: item.quantity,
                unit: 'وحدة',
                price: parseFloat(item.price) || 0,
              })),
              total: parseFloat(input.total) || 0,
            }).catch((e) => console.error('[Email] Order notification failed:', e));
          } catch (err) {
            console.error("PDF generation error:", err);
          }
        }

        return {
          success: true,
          orderId: order.id,
          orderNumber,
          whatsappLink: generateWhatsAppLink(
            { ...order, items: input.items } as any,
            invoiceUrl
          ),
        };
      }),

    list: staffProcedure("orders.view").query(async () => {
      return getAllOrders();
    }),

    getById: staffProcedure("orders.view")
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return getOrderById(input.id);
      }),

    getByIdPublic: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return getOrderById(input.id);
      }),

    updateStatus: staffProcedure("orders.update_status")
      .input(z.object({ id: z.number(), status: z.string() }))
      .mutation(async ({ input }) => {
        await updateOrderStatus(input.id, input.status);
        return { success: true };
      }),

    stats: staffProcedure("orders.view").query(async () => {
      return getOrderStats();
    }),

    // Confirm order and deduct stock
    confirm: staffProcedure("orders.update_status")
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await confirmOrderAndDeductStock(input.id);
        return { success: true };
      }),

    // Cancel order
    cancel: staffProcedure("orders.cancel")
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await updateOrderStatus(input.id, "cancelled");
        return { success: true };
      }),

    // Return order and restore stock
    return: staffProcedure("orders.cancel")
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await returnOrderAndRestoreStock(input.id);
        return { success: true };
      }),

    // Customer: get orders by phone
    getByPhone: publicProcedure
      .input(z.object({ phone: z.string().min(1) }))
      .query(async ({ input }) => {
        return getOrdersByPhone(input.phone);
      }),

    // Customer: get own orders (logged-in)
    getMyOrders: protectedProcedure.query(async ({ ctx }) => {
      return getOrdersByUserId(ctx.user.id);
    }),

    // Public: get order by orderNumber (for invoice page)
    getByNumber: publicProcedure
      .input(z.object({ orderNumber: z.string().min(1) }))
      .query(async ({ input }) => {
        return getOrderByNumber(input.orderNumber);
      }),

    // Admin: delete any order
    adminDelete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const order = await getOrderById(input.id);
        if (!order) throw new TRPCError({ code: "NOT_FOUND", message: "الطلب غير موجود" });
        await deleteOrder(input.id);
        return { success: true };
      }),

    // Customer: delete own pending order only
    deleteOwn: publicProcedure
      .input(z.object({ id: z.number(), phone: z.string().optional() }))
      .mutation(async ({ input, ctx }) => {
        const order = await getOrderById(input.id);
        if (!order) throw new TRPCError({ code: "NOT_FOUND", message: "الطلب غير موجود" });
        // Allow if logged-in user owns this order OR phone matches
        const isOwner = ctx.user && order.userId === ctx.user.id;
        const phoneMatch = input.phone && order.phone === input.phone;
        if (!isOwner && !phoneMatch) throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح" });
        // Only allow deletion of pending orders — confirmed/cancelled/shipped cannot be deleted by customer
        if (order.status !== "pending") {
          throw new TRPCError({ code: "BAD_REQUEST", message: "لا يمكن حذف الطلب بعد تأكيده — تواصل معنا عبر واتسآب لأي تعديل" });
        }
        await deleteOrder(input.id);
        return { success: true };
      }),
  }),

  // ===== Categories =====
  categories: router({
    // List all categories (public) — returns flat list, client builds tree
    list: publicProcedure.query(async () => {
      return getAllCategories();
    }),
    // List all categories for admin (includes hidden)
    listAdmin: staffProcedure("products.view").query(async () => {
      return getAllCategoriesAdmin();
    }),

    // Get a single category by id (public)
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return getCategoryById(input.id);
      }),

    // Get a single category by slug (public)
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return getCategoryBySlug(input.slug);
      }),

    // Create a new category (staff with products.edit or admin)
    create: staffProcedure("products.edit")
      .input(z.object({
        name: z.string().min(1).max(100),
        icon: z.string().default("Package2"),
        parentId: z.number().nullable().optional(),
        seoTitle: z.string().optional(),
        seoDescription: z.string().optional(),
        sortOrder: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        return createCategory(input.name.trim(), input.icon, input.parentId, {
          seoTitle: input.seoTitle,
          seoDescription: input.seoDescription,
          sortOrder: input.sortOrder,
        });
      }),

    // Update a category (admin only)
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1).max(100).optional(),
        icon: z.string().optional(),
        imageUrl: z.string().nullable().optional(),
        parentId: z.number().nullable().optional(),
        isHidden: z.number().min(0).max(1).optional(),
        priceLocked: z.number().min(0).max(1).optional(),
        sortOrder: z.number().optional(),
        seoTitle: z.string().nullable().optional(),
        seoDescription: z.string().nullable().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return updateCategory(id, data);
      }),

    // Reorder categories (admin only)
    reorder: adminProcedure
      .input(z.object({ orderedIds: z.array(z.number()) }))
      .mutation(async ({ input }) => {
        return reorderCategories(input.orderedIds);
      }),

    // Delete a category by id (admin only)
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return deleteCategoryById(input.id);
      }),

    // Legacy: Update category icon (admin only)
    updateIcon: adminProcedure
      .input(z.object({ name: z.string(), icon: z.string() }))
      .mutation(async ({ input }) => {
        return updateCategoryIcon(input.name, input.icon);
      }),

    // ---- Attributes (Dynamic Filters) ----

    // List attributes for a category (public — used in storefront filters)
    listAttributes: publicProcedure
      .input(z.object({ categoryId: z.number() }))
      .query(async ({ input }) => {
        return getCategoryAttributes(input.categoryId);
      }),

    // List attributes for admin (includes inactive)
    listAttributesAdmin: staffProcedure("products.view")
      .input(z.object({ categoryId: z.number() }))
      .query(async ({ input }) => {
        return getCategoryAttributesAdmin(input.categoryId);
      }),

    // Get distinct values for an attribute (for building filter options)
    attributeValues: publicProcedure
      .input(z.object({ attributeId: z.number() }))
      .query(async ({ input }) => {
        return getAttributeDistinctValues(input.attributeId);
      }),

    // Create attribute (admin only)
    createAttribute: adminProcedure
      .input(z.object({
        categoryId: z.number(),
        name: z.string().min(1).max(100),
        slug: z.string().min(1).max(120),
        type: z.enum(["select", "multiselect", "range", "boolean"]).default("select"),
        unit: z.string().optional(),
        sortOrder: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        return createCategoryAttribute(input);
      }),

    // Update attribute (admin only)
    updateAttribute: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1).max(100).optional(),
        slug: z.string().min(1).max(120).optional(),
        type: z.enum(["select", "multiselect", "range", "boolean"]).optional(),
        unit: z.string().nullable().optional(),
        sortOrder: z.number().optional(),
        isActive: z.number().min(0).max(1).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return updateCategoryAttribute(id, data);
      }),

    // Delete attribute (admin only)
    deleteAttribute: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return deleteCategoryAttribute(input.id);
      }),

    // Reorder attributes (admin only)
    reorderAttributes: adminProcedure
      .input(z.object({ orderedIds: z.array(z.number()) }))
      .mutation(async ({ input }) => {
        return reorderCategoryAttributes(input.orderedIds);
      }),
  }),

  // ===== Product Attribute Values =====
  productAttributes: router({
    // Get attribute values for a product
    getForProduct: publicProcedure
      .input(z.object({ productId: z.number() }))
      .query(async ({ input }) => {
        return getProductAttributeValues(input.productId);
      }),

    // Bulk upsert attribute values for a product (admin)
    bulkUpsert: staffProcedure("products.edit")
      .input(z.object({
        productId: z.number(),
        values: z.array(z.object({
          attributeId: z.number(),
          value: z.string(),
        })),
      }))
      .mutation(async ({ input }) => {
        await bulkUpsertProductAttributeValues(input.productId, input.values);
        return { success: true };
      }),

    // Get attribute values for multiple products at once (for category page filters)
    getForProducts: publicProcedure
      .input(z.object({ productIds: z.array(z.number()) }))
      .query(async ({ input }) => {
        if (input.productIds.length === 0) return [];
        return getProductsAttributeValues(input.productIds);
      }),

    // Delete all attribute values for a product (admin)
    deleteAll: staffProcedure("products.edit")
      .input(z.object({ productId: z.number() }))
      .mutation(async ({ input }) => {
        await deleteProductAttributeValues(input.productId);
        return { success: true };
      }),
  }),

  // ===== User Management (Admin) =====
  users: router({
    // List all users
    list: staffProcedure("customers.view").query(async () => {
      return getAllUsers();
    }),

    // Get user by id
    getById: staffProcedure("customers.view")
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return getUserById(input.id);
      }),

    // Update user role
    updateRole: adminProcedure
      .input(z.object({ id: z.number(), role: z.enum(["user", "admin"]) }))
      .mutation(async ({ input, ctx }) => {
        // Prevent admin from demoting themselves
        if (input.id === ctx.user.id && input.role === "user") {
          throw new TRPCError({ code: "BAD_REQUEST", message: "لا يمكنك تغيير دورك بنفسك" });
        }
        await updateUserRole(input.id, input.role);
        return { success: true };
      }),

    // Delete user
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        // Prevent admin from deleting themselves
        if (input.id === ctx.user.id) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "لا يمكنك حذف حسابك بنفسك" });
        }
        await deleteUserById(input.id);
        return { success: true };
      }),
    // Update user phone
    updatePhone: protectedProcedure
      .input(z.object({ phone: z.string().min(1) }))
      .mutation(async ({ input, ctx }) => {
        await updateUserPhone(ctx.user.id, input.phone);
        return { success: true };
      }),
    // List guest customers (ordered without login)
    listGuests: staffProcedure("customers.view").query(async () => {
      return getGuestCustomers();
    }),
  }),

  // ===== Search Analytics (Admin) =====
  analytics: router({
    searchKeywords: staffProcedure("reports.view_sales").query(async () => {
      return getSearchAnalytics();
    }),
  }),

  // ===== Product Variants =====
  variants: router({
    // Get all variants for a product (public)
    getByProduct: publicProcedure
      .input(z.object({ productId: z.number() }))
      .query(async ({ input }) => {
        return getProductVariants(input.productId);
      }),
    // Add a variant link
    add: staffProcedure("products.edit")
      .input(z.object({
        productId: z.number(),
        variantProductId: z.number(),
        variantLabel: z.string().min(1),
        variantValue: z.string().min(1),
        sortOrder: z.number().default(0),
      }))
      .mutation(async ({ input }) => {
        await addProductVariant({
          productId: input.productId,
          variantProductId: input.variantProductId,
          variantLabel: input.variantLabel,
          variantValue: input.variantValue,
          sortOrder: input.sortOrder,
        });
        return { success: true };
      }),
    // Delete a single variant link
    delete: staffProcedure("products.edit")
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteProductVariant(input.id);
        return { success: true };
      }),
    // Delete all variants for a product
    deleteAll: staffProcedure("products.edit")
      .input(z.object({ productId: z.number() }))
      .mutation(async ({ input }) => {
        await deleteAllProductVariants(input.productId);
        return { success: true };
      }),
  }),

  // ===== Search Logs =====
  search: router({
    getLogs: staffProcedure("reports.view_sales")
      .input(z.object({ page: z.number().default(1), limit: z.number().default(50) }))
      .query(async ({ input }) => {
        return getSearchLogs(input.page, input.limit);
      }),
    clearLogs: adminProcedure.mutation(async () => {
      await clearSearchLogs();
      return { success: true };
    }),
  }),

  // ===== Staff & Permissions (Admin) =====
  staff: router({
    // List all staff members
    list: adminProcedure.query(async () => {
      const members = await getAllStaff();
      // Attach permissions to each member
      const result = await Promise.all(
        members.map(async (m) => ({
          ...m,
          permissions: await getStaffPermissions(m.id),
        }))
      );
      return result;
    }),

    // Get a single staff member with permissions
    get: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const member = await getStaffById(input.id);
        if (!member) throw new TRPCError({ code: "NOT_FOUND" });
        const permissions = await getStaffPermissions(member.id);
        return { ...member, permissions };
      }),

    // Get available permissions list
    availablePermissions: adminProcedure.query(() => ALL_PERMISSIONS),

    // Add a new staff member (by userId)
    create: adminProcedure
      .input(
        z.object({
          userId: z.number(),
          displayName: z.string().min(1),
          phone: z.string().optional(),
          permissions: z.array(z.string()).default([]),
        })
      )
      .mutation(async ({ input, ctx }) => {
        // Check if already staff
        const existing = await getStaffByUserId(input.userId);
        if (existing) throw new TRPCError({ code: "CONFLICT", message: "هذا المستخدم موظف بالفعل" });
        const result = await createStaff({
          userId: input.userId,
          displayName: input.displayName,
          phone: input.phone,
          addedBy: ctx.user.id,
        });
        const insertId = (result as unknown as [{ insertId: number }])[0].insertId;
        if (input.permissions.length > 0) {
          await setStaffPermissions(insertId, input.permissions);
        }
        return { success: true, staffId: insertId };
      }),

    // Update staff info
    update: adminProcedure
      .input(
        z.object({
          id: z.number(),
          displayName: z.string().min(1).optional(),
          phone: z.string().optional(),
          isActive: z.number().min(0).max(1).optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await updateStaff(id, data);
        return { success: true };
      }),

    // Toggle active/disabled
    toggleActive: adminProcedure
      .input(z.object({ id: z.number(), isActive: z.number().min(0).max(1) }))
      .mutation(async ({ input }) => {
        await updateStaff(input.id, { isActive: input.isActive });
        return { success: true };
      }),

    // Remove staff member
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteStaff(input.id);
        return { success: true };
      }),

    // Set all permissions at once (replace)
    setPermissions: adminProcedure
      .input(z.object({ staffId: z.number(), permissions: z.array(z.string()) }))
      .mutation(async ({ input }) => {
        await setStaffPermissions(input.staffId, input.permissions);
        return { success: true };
      }),

    // Add single permission
    addPermission: adminProcedure
      .input(z.object({ staffId: z.number(), permission: z.string() }))
      .mutation(async ({ input }) => {
        await addStaffPermission(input.staffId, input.permission);
        return { success: true };
      }),

    // Remove single permission
    removePermission: adminProcedure
      .input(z.object({ staffId: z.number(), permission: z.string() }))
      .mutation(async ({ input }) => {
        await removeStaffPermission(input.staffId, input.permission);
        return { success: true };
      }),

    // Get my own permissions (for logged-in staff)
    myPermissions: protectedProcedure.query(async ({ ctx }) => {
      const member = await getStaffByUserId(ctx.user.id);
      if (!member) return { isStaff: false, permissions: [] as string[], isActive: false };
      const permissions = await getStaffPermissions(member.id);
      return { isStaff: true, permissions, isActive: !!member.isActive };
    }),
    // ── Pending emails (pre-registration by email) ──
    listPending: adminProcedure.query(async () => {
      return getAllPendingEmails();
    }),
    addPending: adminProcedure
      .input(z.object({
        email: z.string().email(),
        displayName: z.string().min(1),
        permissions: z.array(z.string()),
      }))
      .mutation(async ({ input, ctx }) => {
        await createPendingEmail({
          email: input.email,
          displayName: input.displayName,
          permissions: input.permissions,
          addedBy: ctx.user.id,
        });
        return { success: true };
      }),
    deletePending: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deletePendingEmail(input.id);
        return { success: true };
      }),
    updatePendingPermissions: adminProcedure
      .input(z.object({ id: z.number(), permissions: z.array(z.string()) }))
      .mutation(async ({ input }) => {
        await updatePendingEmailPermissions(input.id, input.permissions);
        return { success: true };
      }),
  }),

  // ===== Generic Settings (key-value) =====
  settings: router({
    get: publicProcedure
      .input(z.object({ key: z.string() }))
      .query(async ({ input }) => {
        const value = await getStoreSetting(input.key);
        return { key: input.key, value: value ?? "" };
      }),
    set: staffProcedure("products.edit")
      .input(z.object({ key: z.string(), value: z.string() }))
      .mutation(async ({ input }) => {
        await setStoreSetting(input.key, input.value);
        return { success: true };
      }),
  }),
  // ===== Store Settings =====
  store: router({
    isOpen: publicProcedure.query(async () => {
      const val = await getStoreSetting("store_open");
      return val === null ? true : val === "true";
    }),
    setOpen: adminProcedure
      .input(z.object({ open: z.boolean() }))
      .mutation(async ({ input }) => {
        await setStoreSetting("store_open", input.open ? "true" : "false");
        return { success: true, open: input.open };
      }),

  }),

  // ===== Product Reorder =====
  productReorder: router({
    reorder: staffProcedure("products.edit")
      .input(z.object({ orderedIds: z.array(z.number()) }))
      .mutation(async ({ input }) => {
        await reorderProducts(input.orderedIds);
        return { success: true };
      }),
  }),

  // ===== Price Access (locked categories) =====
  priceAccess: router({
    // Public: submit a request to activate prices
    submitRequest: publicProcedure
      .input(
        z.object({
          fullName: z.string().min(1),
          companyName: z.string().min(1),
          phone: z.string().min(1),
          city: z.string().optional(),
          businessType: z.string().optional(),
          notes: z.string().optional(),
          userId: z.number().optional().nullable(),
        })
      )
      .mutation(async ({ input }) => {
        await createPriceApprovalRequest({
          fullName: input.fullName,
          companyName: input.companyName,
          phone: input.phone,
          city: input.city ?? null,
          businessType: input.businessType ?? null,
          notes: input.notes ?? null,
          userId: input.userId ?? null,
          status: "pending",
        });
        return { success: true };
      }),

    // Public: get current user's approved category IDs (returns [] if not logged in)
    myApprovals: publicProcedure.query(async ({ ctx }) => {
      if (!ctx.user) return [];
      return getUserPriceApprovals(ctx.user.id);
    }),

    // Admin: get all requests
    allRequests: adminProcedure.query(async () => {
      return getAllPriceApprovalRequests();
    }),

    // Admin: get all approvals
    allApprovals: adminProcedure.query(async () => {
      return getAllPriceApprovals();
    }),

    // Admin: approve a request and grant access to specific categories
    approveRequest: adminProcedure
      .input(
        z.object({
          requestId: z.number(),
          userId: z.number(),
          categoryIds: z.array(z.number()),
        })
      )
      .mutation(async ({ input, ctx }) => {
        await updatePriceApprovalRequestStatus(input.requestId, "approved", ctx.user.id);
        await grantPriceAccess(input.userId, input.categoryIds, ctx.user.id, input.requestId);
        return { success: true };
      }),

    // Admin: reject a request
    rejectRequest: adminProcedure
      .input(z.object({ requestId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        await updatePriceApprovalRequestStatus(input.requestId, "rejected", ctx.user.id);
        return { success: true };
      }),

    // Admin: grant access directly (without a request)
    grantAccess: adminProcedure
      .input(
        z.object({
          userId: z.number(),
          categoryIds: z.array(z.number()),
        })
      )
      .mutation(async ({ input, ctx }) => {
        await grantPriceAccess(input.userId, input.categoryIds, ctx.user.id);
        return { success: true };
      }),

    // Public: check if a user/session has approval for a category
    checkApproval: publicProcedure
      .input(z.object({ categoryId: z.number(), userId: z.number().optional().nullable() }))
      .query(async ({ input }) => {
        if (!input.userId) return { approved: false };
        const approvedCategoryIds = await getUserPriceApprovals(input.userId);
        const approved = approvedCategoryIds.includes(input.categoryId);
        return { approved };
      }),

    // Admin: revoke access
    revokeAccess: adminProcedure
      .input(
        z.object({
          userId: z.number(),
          categoryIds: z.array(z.number()),
        })
      )
      .mutation(async ({ input }) => {
        await revokePriceAccess(input.userId, input.categoryIds);
        return { success: true };
      }),
  }),

  // ===== Section Pages =====
  sectionPages: router({
    listVisible: publicProcedure.query(async () => getVisibleSectionPages()),
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => getSectionPageBySlug(input.slug)),
    listAll: adminProcedure.query(async () => getAllSectionPages()),
    create: adminProcedure
      .input(z.object({
        categoryId: z.number(),
        pageTitle: z.string(),
        slug: z.string(),
        heroTitle: z.string().optional().nullable(),
        heroSubtitle: z.string().optional().nullable(),
        heroImageUrl: z.string().optional().nullable(),
        description: z.string().optional().nullable(),
        isVisible: z.number().optional(),
        seoTitle: z.string().optional().nullable(),
        seoDescription: z.string().optional().nullable(),
        sortOrder: z.number().optional(),
      }))
      .mutation(async ({ input }) => { await createSectionPage(input); return { success: true }; }),
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        pageTitle: z.string().optional(),
        slug: z.string().optional(),
        heroTitle: z.string().optional().nullable(),
        heroSubtitle: z.string().optional().nullable(),
        heroImageUrl: z.string().optional().nullable(),
        description: z.string().optional().nullable(),
        isVisible: z.number().optional(),
        seoTitle: z.string().optional().nullable(),
        seoDescription: z.string().optional().nullable(),
        sortOrder: z.number().optional(),
      }))
      .mutation(async ({ input }) => { const { id, ...data } = input; await updateSectionPage(id, data); return { success: true }; }),
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => { await deleteSectionPage(input.id); return { success: true }; }),
  }),

  // ===== Blog =====
  blog: router({
    listPublished: publicProcedure.query(async () => getPublishedBlogPosts()),
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        const post = await getBlogPostBySlug(input.slug);
        if (post && post.status === "published") await incrementBlogPostViews(post.id);
        return post;
      }),
    listAll: adminProcedure.query(async () => getAllBlogPostsAdmin()),
    getById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => getBlogPostById(input.id)),
    create: adminProcedure
      .input(z.object({
        title: z.string(),
        slug: z.string(),
        excerpt: z.string().optional().nullable(),
        content: z.string(),
        coverImageUrl: z.string().optional().nullable(),
        authorName: z.string().optional().nullable(),
        status: z.enum(["draft", "published"]).optional(),
        publishedAt: z.date().optional().nullable(),
        seoTitle: z.string().optional().nullable(),
        seoDescription: z.string().optional().nullable(),
        tags: z.string().optional().nullable(),
      }))
      .mutation(async ({ input, ctx }) => {
        await createBlogPost({
          ...input,
          authorId: ctx.user.id,
          authorName: input.authorName ?? ctx.user.name ?? "المدير",
          publishedAt: input.status === "published" ? (input.publishedAt ?? new Date()) : null,
        });
        return { success: true };
      }),
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        slug: z.string().optional(),
        excerpt: z.string().optional().nullable(),
        content: z.string().optional(),
        coverImageUrl: z.string().optional().nullable(),
        authorName: z.string().optional().nullable(),
        status: z.enum(["draft", "published"]).optional(),
        publishedAt: z.date().optional().nullable(),
        seoTitle: z.string().optional().nullable(),
        seoDescription: z.string().optional().nullable(),
        tags: z.string().optional().nullable(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        if (data.status === "published" && !data.publishedAt) data.publishedAt = new Date();
        await updateBlogPost(id, data);
        return { success: true };
      }),
     delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => { await deleteBlogPost(input.id); return { success: true }; }),
  }),

  // ===== Shipping & Payment Companies =====
  shippingCompanies: router({
    // Public: get active shipping companies for checkout
    list: publicProcedure.query(async () => {
      return getShippingCompanies();
    }),
    // Admin: get all (including inactive)
    listAdmin: staffProcedure("products.view").query(async () => {
      return getAllShippingCompaniesAdmin();
    }),
    add: staffProcedure("products.edit")
      .input(z.object({ name: z.string().min(1).max(100) }))
      .mutation(async ({ input }) => {
        await addShippingCompany(input.name.trim());
        return { success: true };
      }),
    delete: staffProcedure("products.edit")
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteShippingCompany(input.id);
        return { success: true };
      }),
    toggle: staffProcedure("products.edit")
      .input(z.object({ id: z.number(), isActive: z.number().min(0).max(1) }))
      .mutation(async ({ input }) => {
        await toggleShippingCompany(input.id, input.isActive);
        return { success: true };
      }),
  }),

  paymentCompanies: router({
    // Public: get active payment companies for checkout
    list: publicProcedure.query(async () => {
      return getPaymentCompanies();
    }),
    // Admin: get all (including inactive)
    listAdmin: staffProcedure("products.view").query(async () => {
      return getAllPaymentCompaniesAdmin();
    }),
    add: staffProcedure("products.edit")
      .input(z.object({ name: z.string().min(1).max(100) }))
      .mutation(async ({ input }) => {
        await addPaymentCompany(input.name.trim());
        return { success: true };
      }),
    delete: staffProcedure("products.edit")
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deletePaymentCompany(input.id);
        return { success: true };
      }),
    toggle: staffProcedure("products.edit")
      .input(z.object({ id: z.number(), isActive: z.number().min(0).max(1) }))
      .mutation(async ({ input }) => {
        await togglePaymentCompany(input.id, input.isActive);
        return { success: true };
      }),
  }),

  // ===== Site Content (CMS) =====
  content: router({
    // Public: get content for a section (used by LandingPage)
    getSection: publicProcedure
      .input(z.object({ section: z.string() }))
      .query(async ({ input }) => {
        return getSiteContent(input.section);
      }),
    // Admin: get all content sections
    getAll: staffProcedure("products.view").query(async () => {
      return getAllSiteContent();
    }),
    // Admin: get defaults (for reset functionality)
    getDefaults: staffProcedure("products.view").query(async () => {
      return getSiteContentDefaults();
    }),
    // Admin: update a section's content in bulk
    updateSection: staffProcedure("products.edit")
      .input(z.object({
        section: z.string(),
        data: z.record(z.string(), z.string()),
      }))
      .mutation(async ({ input }) => {
        await setSiteContentBulk(input.section, input.data);
        return { success: true };
      }),
  }),

});
export type AppRouter = typeof appRouter;
