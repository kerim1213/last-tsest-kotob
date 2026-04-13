# KOTOB Store — دليل المشروع

## معلومات السيرفر

| المعلومة | القيمة |
|----------|--------|
| السيرفر | Hetzner VPS |
| IP | 46.225.231.20 |
| الدومين | https://kotob-group.com |
| نظام التشغيل | Ubuntu 24.04 LTS |
| مسار الكود | /var/www/kotop-store |
| مدير العمليات | PM2 — process name: `kotop-store` |

---

## قاعدة البيانات

| المعلومة | القيمة |
|----------|--------|
| النوع | MySQL 8.0 |
| الموقع | محلي على Hetzner (localhost) |
| اسم القاعدة | kotop |
| المستخدم | kotop |
| الباسورد | KotopSecure2024 |
| الاتصال | mysql://kotop:KotopSecure2024@localhost:3306/kotop |

> تم نقل قاعدة البيانات من Railway إلى Hetzner بتاريخ 28 فبراير 2026. لا يوجد أي ارتباط بـ Railway.

---

## أمر التحديث بعد كل تعديل في Manus

```bash
ssh root@46.225.231.20
# الباسورد: dXmX77CaAuww

cd /var/www/kotop-store && git pull && pnpm build && pm2 restart kotop-store
```

---

## رسالة جاهزة للـ AI في محادثة Manus جديدة

```
أريد تعديل على موقع KOTOB Store.

معلومات المشروع:
- الموقع: https://kotob-group.com
- السيرفر: Hetzner VPS — IP: 46.225.231.20
- مسار الكود على السيرفر: /var/www/kotop-store
- مشروع Manus: kotop_store في /home/ubuntu/kotop_store
- قاعدة البيانات: MySQL محلي على Hetzner (localhost:3306/kotop)
- PM2 process: kotop-store
- GitHub: متصل تلقائياً عبر Manus

بعد أي تعديل نفّذ على السيرفر:
cd /var/www/kotop-store && git pull && pnpm build && pm2 restart kotop-store

التعديل المطلوب: [اكتب التعديل هنا]
```

---

## الإيميلات (Resend)

| المعلومة | القيمة |
|----------|--------|
| الخدمة | Resend |
| الدومين | kotob-group.com |
| الإيميل المرسل منه | noreply@kotob-group.com |

---

## ملاحظات DNS مهمة

- لا تحذف سجلات Microsoft 365 (MX @ و TXT NETORGFT...)
- لا تحذف سجل SPF الخاص بـ secureserver.net
- سجلات Resend المضافة: DKIM (resend._domainkey) + MX (send) + TXT SPF (send)
