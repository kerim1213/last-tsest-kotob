import PDFDocument from "pdfkit";
import path from "path";
import fs from "fs";

interface OrderItem {
  productName: string;
  quantity: number;
  price: string | number;
  subtotal: string | number;
  orderType?: string;
}

interface OrderData {
  orderNumber: string;
  customerName: string;
  phone: string;
  address: string;
  governorate?: string | null;
  shippingCompany?: string | null;
  paymentMethod?: string | null;
  orderType?: string | null;
  notes?: string | null;
  total: string | number;
  status: string;
  createdAt: Date;
  items: OrderItem[];
}

function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    pending: "قيد الانتظار",
    confirmed: "مؤكد",
    processing: "قيد المعالجة",
    shipped: "تم الشحن",
    delivered: "تم التوصيل",
    cancelled: "ملغي",
    returned: "مرتجع",
  };
  return labels[status] || status;
}

function findArabicFont(): string | null {
  const candidates = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    "/usr/share/fonts/truetype/freefont/FreeSans.ttf",
    "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf",
    "/usr/share/fonts/truetype/noto/NotoNaskhArabic-Regular.ttf",
    "/usr/share/fonts/opentype/noto/NotoSans-Regular.otf",
  ];
  for (const f of candidates) {
    if (fs.existsSync(f)) return f;
  }
  return null;
}

const C = {
  black: "#111111",
  dark: "#222222",
  gray: "#888888",
  lightGray: "#cccccc",
  bg: "#f5f5f5",
  bgAlt: "#fafafa",
  white: "#ffffff",
  border: "#e0e0e0",
  borderLight: "#f0f0f0",
};

export async function generateOrderPDF(order: OrderData, waLink: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: "A4", margin: 40, info: { Title: `Invoice ${order.orderNumber}` } });
      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      const fontPath = findArabicFont();
      if (fontPath) {
        doc.registerFont("Arabic", fontPath);
        doc.font("Arabic");
      }

      const M = 40;
      const W = doc.page.width - M * 2;

      // ─── Header ───
      doc.fontSize(22).fillColor(C.black).text("KOTOB GROUP", M, M, { width: W, align: "center" });
      doc.fontSize(9).fillColor(C.gray).text("مجموعة نوار قطب للتجارة والصناعة", M, M + 28, { width: W, align: "center" });
      doc.fontSize(8).fillColor(C.lightGray).text("Trading & Chemical Industries Co", M, M + 42, { width: W, align: "center" });

      // ─── Header line ───
      const lineY = M + 58;
      doc.rect(M, lineY, W, 2).fill(C.black);

      // ─── Subtitle ───
      const subY = lineY + 10;
      doc.fillColor(C.gray).fontSize(9).text("المصدر الشامل للمواد الأولية والعبوات", M, subY, { width: W, align: "center" });

      // ─── Invoice number ───
      const badgeY = subY + 20;
      const badgeText = `فاتورة رقم: ${order.orderNumber}`;
      doc.roundedRect(M + W / 2 - 120, badgeY, 240, 24, 12).lineWidth(1).stroke(C.black);
      doc.fillColor(C.black).fontSize(10).text(badgeText, M + W / 2 - 120, badgeY + 6, { width: 240, align: "center" });

      // ─── Divider ───
      const divY = badgeY + 36;
      doc.rect(M, divY, W, 0.5).fill(C.border);

      // ─── Info Section ───
      const infoY = divY + 14;
      const midX = M + W / 2;

      doc.fillColor(C.black).fontSize(11).text("معلومات الطلب", midX + 10, infoY, { width: W / 2 - 20 });
      doc.fillColor(C.black).fontSize(11).text("معلومات العميل", M + 10, infoY, { width: W / 2 - 20 });

      const headLineY = infoY + 18;
      doc.rect(midX + 10, headLineY, W / 2 - 20, 0.5).fill(C.border);
      doc.rect(M + 10, headLineY, W / 2 - 20, 0.5).fill(C.border);

      const date = new Date(order.createdAt).toLocaleDateString("ar-SY", { year: "numeric", month: "long", day: "numeric" });
      const time = new Date(order.createdAt).toLocaleTimeString("ar-SY", { hour: "2-digit", minute: "2-digit" });

      const infoRow = (x: number, y: number, label: string, value: string) => {
        doc.fillColor(C.gray).fontSize(9).text(`${label}:`, x, y);
        doc.fillColor(C.dark).fontSize(9).text(value, x + 80, y);
      };

      let ry = headLineY + 10;
      infoRow(midX + 10, ry, "رقم الطلب", order.orderNumber); ry += 16;
      infoRow(midX + 10, ry, "التاريخ", date); ry += 16;
      infoRow(midX + 10, ry, "الوقت", time); ry += 16;

      doc.fillColor(C.gray).fontSize(9).text("الحالة:", midX + 10, ry);
      const statusLabel = getStatusLabel(order.status);
      const statusW = doc.widthOfString(statusLabel) + 16;
      doc.roundedRect(midX + 90, ry - 2, statusW, 16, 8).lineWidth(1).stroke(C.lightGray);
      doc.fillColor(C.dark).fontSize(8).text(statusLabel, midX + 90, ry + 1, { width: statusW, align: "center" });
      ry += 16;

      let ly = headLineY + 10;
      infoRow(M + 10, ly, "الاسم", order.customerName); ly += 16;
      infoRow(M + 10, ly, "الهاتف", order.phone); ly += 16;
      infoRow(M + 10, ly, "العنوان", order.address); ly += 16;
      if (order.shippingCompany) {
        infoRow(M + 10, ly, "طريقة الشحن", order.shippingCompany); ly += 16;
      }
      if (order.paymentMethod) {
        infoRow(M + 10, ly, "طريقة الدفع", order.paymentMethod); ly += 16;
      }

      // ─── Items Table ───
      const tableTopY = Math.max(ry, ly) + 20;
      doc.fillColor(C.black).fontSize(11).text("تفاصيل الطلب", M, tableTopY, { width: W, align: "right" });

      const thY = tableTopY + 20;
      doc.rect(M, thY, W, 26).fill(C.bg);
      doc.rect(M, thY + 25.5, W, 0.5).fill(C.lightGray);
      doc.fillColor(C.gray).fontSize(9);
      doc.text("المنتج", M + W * 0.55, thY + 8, { width: W * 0.4, align: "right" });
      doc.text("الكمية", M + W * 0.4, thY + 8, { width: W * 0.15, align: "center" });
      doc.text("السعر (ل.س)", M + W * 0.2, thY + 8, { width: W * 0.2, align: "center" });
      doc.text("المجموع (ل.س)", M, thY + 8, { width: W * 0.2, align: "center" });

      let rowY = thY + 26;
      order.items.forEach((item, i) => {
        const itemType = (item as any).orderType || order.orderType || "retail";
        const typeLabel = itemType === "wholesale" ? "جملة" : "مفرق";
        const rowH = 36;
        const bg = i % 2 === 0 ? C.white : C.bgAlt;
        doc.rect(M, rowY, W, rowH).fill(bg);

        doc.fillColor(C.gray).fontSize(7).text(typeLabel, M + W * 0.55, rowY + 6, { width: W * 0.4, align: "right" });
        doc.fillColor(C.dark).fontSize(9).text(item.productName, M + W * 0.55, rowY + 18, { width: W * 0.4, align: "right" });

        doc.fillColor(C.dark).fontSize(9);
        doc.text(String(item.quantity), M + W * 0.4, rowY + 13, { width: W * 0.15, align: "center" });
        doc.text(parseFloat(item.price as string).toFixed(2), M + W * 0.2, rowY + 13, { width: W * 0.2, align: "center" });
        doc.fillColor(C.black).fontSize(9);
        doc.text(parseFloat(item.subtotal as string).toFixed(2), M, rowY + 13, { width: W * 0.2, align: "center" });

        doc.rect(M, rowY + rowH - 0.5, W, 0.5).fill(C.borderLight);
        rowY += rowH;
      });

      // ─── Total row ───
      doc.rect(M, rowY, W, 30).fill(C.black);
      doc.fillColor(C.white).fontSize(12).font(fontPath ? "Arabic" : "Helvetica-Bold");
      doc.text("الإجمالي الكلي", M + W * 0.4, rowY + 9, { width: W * 0.55, align: "right" });
      doc.text(parseFloat(order.total as string).toFixed(2) + " ل.س", M + 10, rowY + 9, { width: W * 0.35, align: "center" });

      // ─── Notes ───
      let nextY = rowY + 42;
      if (order.notes) {
        doc.font(fontPath ? "Arabic" : "Helvetica");
        doc.rect(M, nextY, W, 50).fill(C.bgAlt);
        doc.rect(M, nextY, W, 50).lineWidth(0.5).stroke(C.border);
        doc.fillColor(C.dark).fontSize(10).text("ملاحظات:", M + 10, nextY + 8, { width: W - 20, align: "right" });
        doc.fillColor(C.gray).fontSize(9).text(order.notes, M + 10, nextY + 24, { width: W - 20, align: "right" });
        nextY += 60;
      }

      // ─── Contact ───
      doc.font(fontPath ? "Arabic" : "Helvetica");
      const waY = nextY + 5;
      doc.roundedRect(M, waY, W, 32, 4).lineWidth(0.5).stroke(C.border);
      doc.fillColor(C.gray).fontSize(10).text("للتواصل والاستفسار: +963965151032 (واتساب)", M, waY + 10, { width: W, align: "center" });

      // ─── Footer ───
      const footerY = waY + 46;
      doc.rect(M, footerY, W, 2).fill(C.black);
      doc.fillColor(C.gray).fontSize(9).text("KOTOB GROUP — شكرًا لثقتكم بنا، نسعد بخدمتكم دائمًا", M, footerY + 10, { width: W, align: "center" });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

export function generateWhatsAppLink(order: OrderData, invoicePageUrl?: string): string {
  const itemsList = Array.isArray((order as any).items) && (order as any).items.length > 0
    ? (order as any).items.map((item: any) =>
        `  • ${item.productName} × ${item.quantity} = ${parseFloat(String(item.subtotal || (parseFloat(String(item.price)) * item.quantity))).toFixed(2)} ل.س`
      ).join('\n')
    : '';

  const message = encodeURIComponent(
    `🛍️ *طلب جديد من KOTOB Store*\n\n` +
    `📋 رقم الطلب: ${order.orderNumber}\n` +
    `👤 الاسم: ${order.customerName}\n` +
    `📞 الهاتف: ${order.phone}\n` +
    `📍 العنوان: ${order.address}\n` +
    ((order as any).notes ? `📝 ملاحظات: ${(order as any).notes}\n` : '') +
    (itemsList ? `\n🧾 *المنتجات:*\n${itemsList}\n` : '') +
    `\n💰 *الإجمالي: ${parseFloat(order.total as string).toFixed(2)} ل.س*\n` +
    (invoicePageUrl ? `\n🔗 *رابط الفاتورة:*\n${invoicePageUrl}\n` : '') +
    `\nشكراً لتسوقكم معنا! 🙏`
  );
  return `https://wa.me/963965151032?text=${message}`;
}
