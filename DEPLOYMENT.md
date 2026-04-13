# دليل نشر وتحديث KOTOB Store

## معلومات السيرفر الحالي

| العنصر | القيمة |
|--------|--------|
| الموقع | https://kotob-group.com |
| السيرفر | Hetzner VPS |
| IP السيرفر | 46.225.231.20 |
| مسار الكود على السيرفر | /var/www/kotop-store |
| مشروع Manus | kotop_store في /home/ubuntu/kotop_store |
| قاعدة البيانات | Railway MySQL |
| PM2 process name | kotop-store |
| إيميل الإشعارات | kotobgroup1@gmail.com |
| عنوان المُرسل | noreply@kotob-group.com |
| Google OAuth Callback | https://kotob-group.com/api/auth/google/callback |

---

## الاتصال بالسيرفر

```bash
ssh root@46.225.231.20
# الباسورد: من Hetzner Console → Rescue → Root Password
```

## أمر التحديث السريع (بعد كل تعديل في Manus)

```bash
cd /var/www/kotop-store && git pull && pnpm build && pm2 restart kotop-store
```

## إذا احتاج التحديث تغيير في قاعدة البيانات

```bash
cd /var/www/kotop-store && git pull && pnpm db:push && pnpm build && pm2 restart kotop-store
```

## رسالة للـ AI عند طلب تعديل جديد

انسخ هذا النص وأرسله في محادثة Manus جديدة:

```
أريد تعديل على موقع KOTOB Store.

معلومات المشروع:
- الموقع: https://kotob-group.com
- السيرفر: Hetzner VPS - IP: 46.225.231.20
- مسار الكود على السيرفر: /var/www/kotop-store
- مشروع Manus: kotop_store في /home/ubuntu/kotop_store
- قاعدة البيانات: Railway MySQL
- PM2 process: kotop-store
- GitHub: متصل تلقائياً عبر Manus

بعد أي تعديل نفّذ على السيرفر:
cd /var/www/kotop-store && git pull && pnpm build && pm2 restart kotop-store

التعديل المطلوب: [اكتب التعديل هنا]
```

## روابط مهمة

- [لوحة تحكم Hetzner](https://console.hetzner.cloud)
- [لوحة تحكم Railway (قاعدة البيانات)](https://railway.app)
- [Resend (إيميلات)](https://resend.com)
- [Google Cloud Console (OAuth)](https://console.cloud.google.com) — مشروع: Koton-group last
- [GoDaddy DNS](https://dcc.godaddy.com/manage/kotob-group.com/dns)
- [لوحة تحكم الموقع](https://kotob-group.com/admin)

---

# دليل نشر KOTOB Store على Hostinger

## المتطلبات الأساسية

- استضافة Hostinger VPS أو Business Hosting مع Node.js
- قاعدة بيانات MySQL (متوفرة في Hostinger)
- Node.js 18+ 
- pnpm (أو npm)

---

## الخطوة 1: تحضير المشروع للنشر

### 1.1 إنشاء ملف `.env` للإنتاج

أنشئ ملف `.env` في مجلد المشروع:

```env
# قاعدة البيانات (من لوحة Hostinger)
DATABASE_URL=mysql://USERNAME:PASSWORD@HOST:3306/DATABASE_NAME

# JWT Secret (أي نص عشوائي طويل)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# بيئة التشغيل
NODE_ENV=production

# المنفذ (اختياري، الافتراضي 3000)
PORT=3000
```

### 1.2 بناء المشروع

```bash
# تثبيت المكتبات
pnpm install

# بناء الواجهة الأمامية والـ Backend
pnpm build

# تطبيق مخطط قاعدة البيانات
pnpm db:push
```

### 1.3 إضافة المنتجات الأولية

```bash
# إضافة المنتجات التجريبية
node seed.mjs
```

---

## الخطوة 2: رفع الملفات على Hostinger

### الطريقة أ: عبر SSH

```bash
# رفع المشروع بالكامل (باستثناء node_modules)
rsync -avz --exclude='node_modules' --exclude='.git' \
  ./ user@your-server:/var/www/kotop-store/

# الاتصال بالسيرفر
ssh user@your-server

# الانتقال لمجلد المشروع
cd /var/www/kotop-store

# تثبيت المكتبات للإنتاج
pnpm install --production
```

### الطريقة ب: عبر File Manager في Hostinger

1. اضغط على ملفات المشروع وانشئ ملف ZIP (باستثناء `node_modules` و `.git`)
2. ارفع الملف عبر File Manager
3. فك الضغط في `/public_html` أو مجلد مخصص
4. اتصل عبر SSH وشغّل `pnpm install`

---

## الخطوة 3: إعداد قاعدة البيانات على Hostinger

1. من لوحة Hostinger، انتقل إلى **Databases → MySQL Databases**
2. أنشئ قاعدة بيانات جديدة
3. أنشئ مستخدم وامنحه كامل الصلاحيات
4. انسخ بيانات الاتصال وضعها في `.env`
5. شغّل: `pnpm db:push`

---

## الخطوة 4: تشغيل التطبيق

### باستخدام PM2 (موصى به)

```bash
# تثبيت PM2
npm install -g pm2

# تشغيل التطبيق
pm2 start dist/index.js --name "kotop-store" --env production

# تشغيل تلقائي عند إعادة التشغيل
pm2 startup
pm2 save

# مراقبة السجلات
pm2 logs kotop-store
```

### باستخدام systemd

أنشئ ملف `/etc/systemd/system/kotop-store.service`:

```ini
[Unit]
Description=KOTOP Store
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/kotop-store
ExecStart=/usr/bin/node dist/index.js
Restart=on-failure
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

```bash
systemctl enable kotop-store
systemctl start kotop-store
```

---

## الخطوة 5: إعداد Nginx (Reverse Proxy)

أنشئ ملف `/etc/nginx/sites-available/kotop-store`:

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    # رفع الصور المحلية
    location /uploads/ {
        alias /var/www/kotop-store/server/uploads/;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    # تمرير الطلبات للتطبيق
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        client_max_body_size 10M;
    }
}
```

```bash
# تفعيل الإعداد
ln -s /etc/nginx/sites-available/kotop-store /etc/nginx/sites-enabled/
nginx -t
systemctl reload nginx
```

---

## الخطوة 6: إضافة SSL (HTTPS)

```bash
# تثبيت Certbot
apt install certbot python3-certbot-nginx

# الحصول على شهادة SSL مجانية
certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

---

## الخطوة 7: إعداد المدير

### ترقية حساب المدير

بعد تسجيل الدخول لأول مرة، شغّل هذا الأمر في قاعدة البيانات:

```sql
UPDATE users SET role = 'admin' WHERE email = 'your-admin-email@example.com';
```

أو عبر MySQL CLI:
```bash
mysql -u USERNAME -p DATABASE_NAME
```

### الوصول للوحة التحكم

- رابط لوحة التحكم: `https://yourdomain.com/admin`
- سجّل الدخول بحسابك
- بعد الترقية لـ admin، ستتمكن من إدارة المنتجات والطلبات

---

## الخطوة 8: إعداد Google OAuth (اختياري)

إذا أردت استخدام Google OAuth بدلاً من Manus OAuth:

1. اذهب إلى [Google Cloud Console](https://console.cloud.google.com)
2. أنشئ مشروع جديد
3. فعّل Google OAuth 2.0
4. أضف `https://yourdomain.com/api/oauth/callback` كـ Authorized Redirect URI
5. أضف Client ID و Client Secret في `.env`

---

## هيكل الملفات المهمة

```
kotop-store/
├── dist/                  ← ملفات البناء (بعد pnpm build)
├── server/
│   ├── uploads/
│   │   ├── images/        ← صور المنتجات (محلية)
│   │   └── invoices/      ← فواتير PDF
│   ├── routers.ts         ← API endpoints
│   ├── db.ts              ← استعلامات قاعدة البيانات
│   └── pdfGenerator.ts    ← توليد الفواتير
├── client/src/            ← الواجهة الأمامية
├── drizzle/               ← مخطط قاعدة البيانات
├── seed.mjs               ← إضافة المنتجات الأولية
├── .env                   ← متغيرات البيئة (لا ترفعه!)
└── DEPLOYMENT.md          ← هذا الملف
```

---

## نقل الصور عند الانتقال للاستضافة

```bash
# نقل صور المنتجات
scp -r server/uploads/ user@your-server:/var/www/kotop-store/server/
```

---

## استكشاف الأخطاء

### المشكلة: لا يمكن الاتصال بقاعدة البيانات
- تحقق من `DATABASE_URL` في `.env`
- تأكد أن المستخدم لديه صلاحيات كافية
- تحقق من أن قاعدة البيانات تعمل: `mysql -u user -p`

### المشكلة: صور المنتجات لا تظهر
- تأكد من أن مجلد `server/uploads/images` موجود وله صلاحيات القراءة
- تحقق من إعداد Nginx لخدمة `/uploads/`

### المشكلة: الفواتير PDF لا تُنشأ
- تأكد من أن مجلد `server/uploads/invoices` موجود وله صلاحيات الكتابة
- تحقق من سجلات PM2: `pm2 logs kotop-store`

---

## معلومات التواصل

- **واتساب المتجر**: +963968089148
- **رابط الواتساب**: https://wa.me/963968089148
