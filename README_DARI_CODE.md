# 🚀 dari-code.com - موقع الأكواد البرمجية

## 📝 الوصف
موقع dari-code.com هو منصة شاملة لمشاركة الأكواد البرمجية مع دعم كامل للغة العربية. يحتوي على 6 لغات برمجية رئيسية مع 30 كود جاهز للاستخدام.

## ✨ المميزات

### 🎨 واجهة مستخدم جميلة
- ألوان متدرجة جميلة (Indigo, Purple, Pink)
- تصميم عصري وسلس
- دعم كامل للغة العربية (RTL)
- Responsive Design يعمل على جميع الأجهزة

### 💻 نظام الأكواد
- **30 كود جاهز** (5 لكل لغة):
  - Python
  - JavaScript
  - HTML
  - CSS
  - Java
  - SQL
- إضافة أكواد جديدة من المستخدمين
- بحث وفلترة حسب اللغة
- زر نسخ وزر عرض/إخفاء الكود

### 👥 نظام المستخدمين
- تسجيل دخول وإنشاء حساب
- حساب مالك (Admin) مع صلاحيات خاصة
- حفظ الأكواد مرتبطة بالمستخدم

### 🎫 نظام الدعم الفني
- إنشاء تذاكر دعم فني
- محادثات لا محدودة في كل تذكرة
- حذف التذاكر
- إغلاق التذاكر (للمالك فقط)
- واجهة محادثة جميلة

### ⚙️ لوحة الأدمن (للمالك فقط)
- **إدارة الأكواد:**
  - عرض جميع الأكواد
  - عرض إيميل منشئ الكود
  - حذف أي كود
  
- **إدارة المستخدمين:**
  - عرض جميع المستخدمين
  - حذف مستخدمين (يحذف معهم أكوادهم وتذاكرهم)
  
- **الإعدادات:**
  - تعديل الاسم
  - تعديل الإيميل
  - تغيير كلمة المرور

## 🔐 بيانات المالك الافتراضية
```
البريد: majddary965@gmail.com
كلمة المرور: Mmaa3551
```

## 🛠️ التقنيات المستخدمة

### Backend
- **FastAPI** - إطار عمل Python سريع
- **MongoDB** - قاعدة بيانات NoSQL
- **Motor** - MongoDB async driver
- **JWT** - للمصادقة والتوكنات
- **Passlib + Bcrypt** - لتشفير كلمات المرور

### Frontend
- **React 19** - مكتبة JavaScript
- **Axios** - للتواصل مع API
- **Tailwind CSS** - للتصميم
- **React Router** - للتنقل

## 📂 هيكل المشروع
```
/app/
├── backend/
│   ├── server.py          # ملف API الرئيسي
│   ├── requirements.txt   # مكتبات Python
│   └── .env              # متغيرات البيئة
├── frontend/
│   ├── src/
│   │   ├── App.js        # التطبيق الرئيسي
│   │   ├── App.css       # التنسيقات
│   │   └── AdminPanel.js # لوحة الأدمن
│   ├── package.json      # مكتبات Node.js
│   └── public/
└── README_DARI_CODE.md
```

## 🚀 API Endpoints

### Authentication
- `POST /api/register` - إنشاء حساب جديد
- `POST /api/login` - تسجيل الدخول

### Codes
- `GET /api/codes` - عرض الأكواد (مع فلترة)
- `POST /api/codes` - إضافة كود جديد

### Support Tickets
- `GET /api/tickets` - عرض التذاكر
- `POST /api/tickets` - إنشاء تذكرة جديدة
- `POST /api/tickets/{ticket_id}/message` - إضافة رسالة
- `DELETE /api/tickets/{ticket_id}` - حذف تذكرة
- `PUT /api/tickets/{ticket_id}/close` - إغلاق تذكرة

### Admin (مالك فقط)
- `GET /api/admin/users` - عرض جميع المستخدمين
- `DELETE /api/admin/users/{user_id}` - حذف مستخدم
- `GET /api/admin/codes` - عرض جميع الأكواد (مع الإيميلات)
- `DELETE /api/admin/codes/{code_id}` - حذف كود
- `PUT /api/admin/profile` - تحديث بيانات الأدمن

## 💾 قاعدة البيانات

### Collections
1. **users** - المستخدمين
   - id, email, name, password, is_owner, created_at

2. **codes** - الأكواد
   - id, name, description, code, language, added_by, added_by_name, added_by_email, created_at

3. **tickets** - التذاكر
   - id, user_id, user_name, user_email, subject, messages[], status, created_at

## 🎨 الألوان المستخدمة

### التدرجات الرئيسية
- **Indigo → Purple → Pink**
  - `from-indigo-600 via-purple-600 to-pink-600`
  - `from-indigo-500 via-purple-500 to-pink-500`

### الخلفيات
- `from-indigo-50 via-purple-50 to-pink-50`

## 📝 ملاحظات هامة
- جميع البيانات محفوظة في MongoDB
- عند حذف مستخدم، يتم حذف جميع أكواده وتذاكره تلقائياً
- المالك لا يمكنه حذف حسابه الخاص
- الأكواد الافتراضية (30 كود) تُضاف تلقائياً عند تشغيل الخادم لأول مرة
- حساب المالك يُنشأ تلقائياً إذا لم يكن موجوداً

## 🔧 التثبيت والتشغيل

### Backend
```bash
cd /app/backend
pip install -r requirements.txt
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

### Frontend
```bash
cd /app/frontend
yarn install
yarn start
```

## 🌐 الموقع المباشر
https://support-chat-upgrade.preview.emergentagent.com

## 📞 الدعم
للدعم والمساعدة، يرجى إنشاء تذكرة من خلال صفحة "الدعم الفني" في الموقع.

---

Made with ❤️ by dari-code.com
