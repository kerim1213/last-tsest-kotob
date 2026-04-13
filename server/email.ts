import { Resend } from "resend";

const ADMIN_EMAIL = "kotobgroup1@gmail.com";
const FROM_EMAIL = "noreply@kotob-group.com";

// Lazy initialization - avoid crash at startup if key is missing
function getResendClient(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.warn("[Email] RESEND_API_KEY is not set, email notifications disabled");
    return null;
  }
  return new Resend(key);
}

export interface OrderEmailData {
  orderNumber: string;
  customerName: string;
  phone: string;
  governorate: string;
  address: string;
  notes?: string;
  items: { name: string; quantity: number; unit: string; price: number }[];
  total: number;
}

export async function sendNewOrderEmail(order: OrderEmailData): Promise<boolean> {
  try {
    const itemsHtml = order.items
      .map(
        (item) =>
          `<tr>
            <td style="padding:8px 12px;border-bottom:1px solid #2a2a2a;text-align:right;">${item.name}</td>
            <td style="padding:8px 12px;border-bottom:1px solid #2a2a2a;text-align:center;">${item.quantity} ${item.unit}</td>
            <td style="padding:8px 12px;border-bottom:1px solid #2a2a2a;text-align:center;">${item.price.toFixed(2)} ل.س</td>
            <td style="padding:8px 12px;border-bottom:1px solid #2a2a2a;text-align:center;">${(item.quantity * item.price).toFixed(2)} ل.س</td>
          </tr>`
      )
      .join("");

    const html = `
<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#0a0a0a;font-family:Arial,sans-serif;color:#e0e0e0;">
  <div style="max-width:600px;margin:0 auto;padding:24px;">
    
    <!-- Header -->
    <div style="background:#111;border:1px solid #222;border-radius:12px;padding:24px;margin-bottom:20px;text-align:center;">
      <h1 style="margin:0;color:#3b82f6;font-size:22px;">🛒 طلب جديد من KOTOB Store</h1>
      <p style="margin:8px 0 0;color:#888;font-size:14px;">رقم الطلب: <strong style="color:#fff;">${order.orderNumber}</strong></p>
    </div>

    <!-- Customer Info -->
    <div style="background:#111;border:1px solid #222;border-radius:12px;padding:20px;margin-bottom:20px;">
      <h2 style="margin:0 0 16px;color:#3b82f6;font-size:16px;">معلومات العميل</h2>
      <table style="width:100%;border-collapse:collapse;">
        <tr>
          <td style="padding:6px 0;color:#888;width:120px;">الاسم:</td>
          <td style="padding:6px 0;color:#fff;font-weight:bold;">${order.customerName}</td>
        </tr>
        <tr>
          <td style="padding:6px 0;color:#888;">رقم الهاتف:</td>
          <td style="padding:6px 0;color:#22c55e;font-weight:bold;" dir="ltr">${order.phone}</td>
        </tr>
        <tr>
          <td style="padding:6px 0;color:#888;">المحافظة:</td>
          <td style="padding:6px 0;color:#fff;">${order.governorate}</td>
        </tr>
        <tr>
          <td style="padding:6px 0;color:#888;">العنوان:</td>
          <td style="padding:6px 0;color:#fff;">${order.address}</td>
        </tr>
        ${order.notes ? `<tr><td style="padding:6px 0;color:#888;">ملاحظات:</td><td style="padding:6px 0;color:#fbbf24;">${order.notes}</td></tr>` : ""}
      </table>
    </div>

    <!-- Products -->
    <div style="background:#111;border:1px solid #222;border-radius:12px;padding:20px;margin-bottom:20px;">
      <h2 style="margin:0 0 16px;color:#3b82f6;font-size:16px;">المنتجات</h2>
      <table style="width:100%;border-collapse:collapse;">
        <thead>
          <tr style="background:#1a1a1a;">
            <th style="padding:10px 12px;text-align:right;color:#888;font-size:13px;">المنتج</th>
            <th style="padding:10px 12px;text-align:center;color:#888;font-size:13px;">الكمية</th>
            <th style="padding:10px 12px;text-align:center;color:#888;font-size:13px;">السعر</th>
            <th style="padding:10px 12px;text-align:center;color:#888;font-size:13px;">الإجمالي</th>
          </tr>
        </thead>
        <tbody>${itemsHtml}</tbody>
      </table>
    </div>

    <!-- Total -->
    <div style="background:#1a2a1a;border:1px solid #22c55e33;border-radius:12px;padding:20px;text-align:center;">
      <p style="margin:0;color:#888;font-size:14px;">الإجمالي الكلي</p>
      <p style="margin:8px 0 0;color:#22c55e;font-size:28px;font-weight:bold;">${order.total.toFixed(2)} ل.س</p>
    </div>

    <!-- Admin Link -->
    <div style="text-align:center;margin-top:20px;">
      <a href="https://kotob-group.com/admin/orders" style="display:inline-block;background:#3b82f6;color:#fff;text-decoration:none;padding:12px 28px;border-radius:8px;font-size:15px;font-weight:bold;">📋 عرض الطلب في لوحة التحكم</a>
    </div>

    <!-- Footer -->
    <p style="text-align:center;color:#444;font-size:12px;margin-top:20px;">
      KOTOB GROUP — مجموعة نوار قطب للتجارة والصناعة
    </p>
  </div>
</body>
</html>`;

    const client = getResendClient();
    if (!client) return false;

    const { error } = await client.emails.send({
      from: FROM_EMAIL,
      to: ADMIN_EMAIL,
      subject: `🛒 طلب جديد #${order.orderNumber} — ${order.customerName}`,
      html,
    });

    if (error) {
      console.error("[Email] Failed to send order notification:", error);
      return false;
    }

    console.log(`[Email] Order notification sent for #${order.orderNumber}`);
    return true;
  } catch (err) {
    console.error("[Email] Unexpected error:", err);
    return false;
  }
}
