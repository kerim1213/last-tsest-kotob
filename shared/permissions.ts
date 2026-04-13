// Centralized permissions registry
// Each permission has: key, label, description, category, isDangerous

export interface PermissionDef {
  key: string;
  label: string;
  description: string;
  category: string;
  isDangerous: boolean;
}

export const PERMISSION_CATEGORIES = [
  "المنتجات",
  "الطلبات",
  "العملاء",
  "التقارير",
  "الموظفين",
] as const;

export const ALL_PERMISSIONS: PermissionDef[] = [
  // ── المنتجات ──
  {
    key: "products.view",
    label: "عرض المنتجات",
    description: "الاطلاع على قائمة المنتجات وتفاصيلها",
    category: "المنتجات",
    isDangerous: false,
  },
  {
    key: "products.create",
    label: "إضافة منتج",
    description: "إضافة منتجات جديدة للمتجر",
    category: "المنتجات",
    isDangerous: false,
  },
  {
    key: "products.edit",
    label: "تعديل منتج",
    description: "تعديل بيانات المنتجات الموجودة",
    category: "المنتجات",
    isDangerous: false,
  },
  {
    key: "products.edit_price",
    label: "تعديل الأسعار",
    description: "تغيير أسعار المنتجات والخصومات",
    category: "المنتجات",
    isDangerous: true,
  },
  {
    key: "products.delete",
    label: "حذف منتج",
    description: "حذف المنتجات نهائياً من المتجر",
    category: "المنتجات",
    isDangerous: true,
  },

  // ── الطلبات ──
  {
    key: "orders.view",
    label: "عرض الطلبات",
    description: "الاطلاع على قائمة الطلبات وتفاصيلها",
    category: "الطلبات",
    isDangerous: false,
  },
  {
    key: "orders.update_status",
    label: "تغيير حالة الطلب",
    description: "تحديث حالة الطلب (مؤكد، قيد التجهيز، مشحون...)",
    category: "الطلبات",
    isDangerous: false,
  },
  {
    key: "orders.print_invoice",
    label: "طباعة فاتورة",
    description: "طباعة وتصدير فواتير الطلبات",
    category: "الطلبات",
    isDangerous: false,
  },
  {
    key: "orders.cancel",
    label: "إلغاء طلب",
    description: "إلغاء الطلبات المعلقة أو المؤكدة",
    category: "الطلبات",
    isDangerous: true,
  },
  {
    key: "orders.edit_completed",
    label: "تعديل طلب مكتمل",
    description: "تعديل بيانات الطلبات بعد إتمامها",
    category: "الطلبات",
    isDangerous: true,
  },
  {
    key: "orders.delete",
    label: "حذف طلب",
    description: "حذف الطلبات نهائياً من السجلات",
    category: "الطلبات",
    isDangerous: true,
  },

  // ── العملاء ──
  {
    key: "customers.view",
    label: "عرض العملاء",
    description: "الاطلاع على قائمة العملاء وبياناتهم",
    category: "العملاء",
    isDangerous: false,
  },
  {
    key: "customers.edit",
    label: "تعديل بيانات العميل",
    description: "تعديل معلومات العملاء",
    category: "العملاء",
    isDangerous: false,
  },

  // ── التقارير ──
  {
    key: "reports.view_sales",
    label: "عرض تقارير المبيعات",
    description: "الاطلاع على إحصائيات وتقارير المبيعات",
    category: "التقارير",
    isDangerous: true,
  },
  {
    key: "reports.export_customers",
    label: "تصدير بيانات العملاء",
    description: "تصدير قائمة العملاء وأرقام هواتفهم",
    category: "التقارير",
    isDangerous: true,
  },

  // ── الموظفين ──
  {
    key: "staff.manage",
    label: "إدارة الموظفين",
    description: "إضافة وتعديل وتعطيل الموظفين وصلاحياتهم",
    category: "الموظفين",
    isDangerous: true,
  },
];

export const PERMISSIONS_BY_CATEGORY = PERMISSION_CATEGORIES.map((cat) => ({
  category: cat,
  permissions: ALL_PERMISSIONS.filter((p) => p.category === cat),
}));

export const DANGEROUS_PERMISSIONS = ALL_PERMISSIONS.filter((p) => p.isDangerous).map((p) => p.key);

export function hasPermission(userPermissions: string[], permission: string): boolean {
  return userPermissions.includes(permission);
}
