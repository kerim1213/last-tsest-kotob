# سياق محادثة مشروع KOTOP Store

## نظرة عامة
- المشروع: **KOTOP Store** — متجر إلكتروني (React + TypeScript + Vite + Express + Drizzle ORM + MySQL)
- صُنع أصلاً على **Manus AI** — انتهى الاشتراك، والآن نكمل التعديلات عبر Claude
- المالك: kerim (kerim1albayrak@gmail.com)
- نظام التشغيل: macOS (MacBook Pro)

## مسار المشروع
```
~/Documents/Claude/Projects/kotob Gr/kotop_full/kotop_store
```

## هيكل المشروع
- `client/` — الواجهة الأمامية (React 19, Tailwind v4, shadcn/ui, wouter)
- `server/` — الخادم (Express, tRPC, Drizzle)
- `shared/` — أنواع ومخططات مشتركة
- `drizzle/` — ملفات الهجرات
- قاعدة البيانات: **MySQL** (محلية الآن)
- إدارة الحزم: **pnpm** (يعمل عبر `npx pnpm`)

---

## طريقة العمل الآمنة (مهم جداً!)

### القاعدة الأساسية:
**جميع التعديلات تتم على النسخة المحلية فقط. السيرفر الأصلي لا يتأثر بأي شيء حتى يقرر المستخدم بنفسه الرفع.**

### خطوات العمل لكل تعديل:
1. **نسخة احتياطية** — قبل تعديل أي ملف، نأخذ نسخة احتياطية من الملف الأصلي
2. **التعديل محلياً** — نعدّل على النسخة المحلية فقط
3. **الاختبار** — نختبر على http://localhost:3000 ونتأكد أن كل شيء شغّال
4. **تأكيد المستخدم** — المستخدم يتأكد بعينه أن التعديل صحيح
5. **الرفع (لاحقاً)** — عند الرفع للسيرفر نستخدم نفس طريقة Manus

### تنبيهات:
- **لا نلمس أي كود أصلي بدون داعي** — نعدّل فقط ما هو مطلوب
- **نضمن أن جميع الميزات الموجودة تعمل 100%** قبل وبعد أي تعديل
- **المستخدم متخوف من كسر الأكواد** — يجب التعامل بحذر شديد

---

## ما تم إنجازه

### الجلسة 1: الإعداد الأولي
1. **فك ضغط المشروع** — استخرجنا `kotop_store_full.zip`
2. **تثبيت التبعيات** — `npx pnpm install` (992 حزمة)
3. **تثبيت MySQL محلياً** — `brew install mysql` (v9.6.0, بدون كلمة مرور root)
4. **إنشاء قاعدة بيانات** — `kotop_store` مع استيراد `kotob_export_v2.sql`
5. **إعداد `.env`** — ربط بقاعدة البيانات المحلية
6. **تشغيل السيرفر** — يعمل على http://localhost:3000 ✅

### الجلسة 2: حل مشكلة تسجيل الدخول المحلي
- **المشكلة:** لا يمكن الدخول للوحة التحكم لأن Google OAuth غير مُعدّ محلياً
- **الحل:** أنشأنا سكربت `dev-login.mjs` للتسجيل محلياً بدون Google
- **كيف يعمل السكربت:**
  1. يضيف مستخدم admin في قاعدة البيانات المحلية فقط
  2. يولّد JWT token
  3. المستخدم ينسخ الكوكي في Console المتصفح
- **مهم:** هذا السكربت لا يغيّر أي سطر كود في المشروع — فقط يضيف سطر في DB المحلية + كوكي في المتصفح
- **نظام Google OAuth الأصلي يبقى سليم 100%** — عند الرفع للسيرفر سيعمل كالمعتاد

---

## إعداد ملف `.env` (محلي)
```
DATABASE_URL=mysql://root@localhost:3306/kotop_store
JWT_SECRET=my-super-secret-jwt-key-change-me-please-32chars
NODE_ENV=development
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_CALLBACK_URL=
```

## نظام المصادقة (Authentication)
- **الطريقة:** Google OAuth → JWT (HS256) → Cookie `app_session_id`
- **تدفق تسجيل الدخول:**
  1. المستخدم يضغط "Login with Google" → يُحوَّل لـ Google
  2. Google يعيده لـ `/api/auth/google/callback`
  3. السيرفر يُنشئ/يحدّث المستخدم في DB ويولّد JWT
  4. JWT يُخزَّن كـ httpOnly cookie
- **حماية Admin:** كل routes الأدمن تمر عبر `adminProcedure` الذي يتحقق من `user.role === 'admin'`
- **أول مستخدم Google يسجّل دخوله يصبح admin تلقائياً** (إذا لم يكن هناك admin)
- **ملفات مهمة:**
  - `server/googleAuth.ts` — تسجيل الدخول بـ Google
  - `server/_core/sdk.ts` — التحقق من الجلسة (JWT verification)
  - `server/_core/trpc.ts` — middleware حماية Admin
  - `server/_core/context.ts` — إنشاء السياق مع بيانات المستخدم
  - `client/src/components/AdminLayout.tsx` — واجهة لوحة التحكم وحمايتها

---

## الأوامر الأساسية
```bash
# الذهاب للمشروع
cd ~/Documents/Claude/Projects/"kotob Gr"/kotop_full/kotop_store

# تشغيل التطوير (ترمينال 1)
npx pnpm dev

# تسجيل دخول محلي للأدمن (ترمينال 2)
node dev-login.mjs

# إيقاف MySQL / إعادة تشغيله
brew services restart mysql

# الدخول لقاعدة البيانات
mysql -u root kotop_store
```

---

## الخطوة التالية
المستخدم يحتاج تسجيل الدخول محلياً عبر `dev-login.mjs` ثم تحديد التعديلات المطلوبة على الموقع (لم تُحدد بعد).

## ملفات مهمة للتعديل لاحقاً
- `client/src/` — صفحات ومكونات React
- `server/db.ts` — منطق قاعدة البيانات والـ seeds
- `server/_core/index.ts` — نقطة دخول السيرفر
- `shared/schema.ts` — مخطط Drizzle (drizzle/schema.ts)
- `.env` — المتغيرات البيئية (لا تُرفع لـ git)
- `dev-login.mjs` — سكربت تسجيل الدخول المحلي (للتطوير فقط، لا يُرفع)
