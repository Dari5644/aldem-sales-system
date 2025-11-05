# 📦 قاعدة البيانات - dari-code.com

## 🎯 نظام قاعدة البيانات

الموقع يستخدم **ملفات JSON** كقاعدة بيانات خارجية، مما يسهل نقل الموقع واستخدامه على أي سيرفر أو استضافة!

## 📁 مجلد قاعدة البيانات

جميع البيانات محفوظة في مجلد:
```
/app/backend/database/
├── users.json      # المستخدمين
├── codes.json      # الأكواد البرمجية
└── tickets.json    # التذاكر والدعم الفني
```

## 📝 الملفات

### 1. users.json
يحتوي على جميع المستخدمين:
```json
[
  {
    "id": "uuid",
    "email": "user@example.com",
    "name": "اسم المستخدم",
    "password": "hashed_password",
    "is_owner": false,
    "created_at": "2025-01-01T00:00:00"
  }
]
```

### 2. codes.json
يحتوي على جميع الأكواد البرمجية:
```json
[
  {
    "id": "uuid",
    "name": "اسم الكود",
    "description": "وصف الكود",
    "code": "الكود البرمجي",
    "language": "Python",
    "added_by": "user_id",
    "added_by_name": "اسم المنشئ",
    "added_by_email": "email@example.com",
    "created_at": "2025-01-01T00:00:00"
  }
]
```

### 3. tickets.json
يحتوي على التذاكر والمحادثات:
```json
[
  {
    "id": "uuid",
    "user_id": "user_id",
    "user_name": "اسم المستخدم",
    "user_email": "email@example.com",
    "subject": "عنوان التذكرة",
    "messages": [
      {
        "id": "uuid",
        "sender_id": "user_id",
        "sender_name": "اسم المرسل",
        "message": "نص الرسالة",
        "timestamp": "2025-01-01T00:00:00"
      }
    ],
    "status": "open",
    "created_at": "2025-01-01T00:00:00"
  }
]
```

## 🔄 كيفية نقل الموقع لسيرفر آخر

### الطريقة الأولى: نسخ المجلد كامل
```bash
# 1. انسخ مجلد database
cp -r /app/backend/database /path/to/new/location/backend/

# 2. شغل الموقع في المكان الجديد
cd /path/to/new/location/backend
python server.py
```

### الطريقة الثانية: نسخ احتياطية
```bash
# إنشاء نسخة احتياطية
tar -czf database_backup_$(date +%Y%m%d).tar.gz /app/backend/database/

# استعادة النسخة الاحتياطية
tar -xzf database_backup_20250101.tar.gz -C /path/to/new/location/backend/
```

## 💾 النسخ الاحتياطي التلقائي

يمكنك إنشاء نسخ احتياطية تلقائية باستخدام cron job:

```bash
# فتح crontab
crontab -e

# إضافة سطر للنسخ الاحتياطي اليومي (كل يوم الساعة 2 صباحاً)
0 2 * * * tar -czf /backups/dari-code-$(date +\%Y\%m\%d).tar.gz /app/backend/database/
```

## 🔧 إعادة تعيين قاعدة البيانات

لحذف جميع البيانات والبدء من جديد:

```bash
# حذف الملفات الموجودة
rm -rf /app/backend/database/*.json

# إعادة تشغيل السيرفر (سينشئ ملفات جديدة تلقائياً)
sudo supervisorctl restart backend
```

## 📊 عرض محتوى قاعدة البيانات

### عرض المستخدمين:
```bash
cat /app/backend/database/users.json | python3 -m json.tool
```

### عرض الأكواد:
```bash
cat /app/backend/database/codes.json | python3 -m json.tool | head -50
```

### عرض التذاكر:
```bash
cat /app/backend/database/tickets.json | python3 -m json.tool
```

### عد السجلات:
```bash
# عدد المستخدمين
python3 -c "import json; print(f'Users: {len(json.load(open(\"/app/backend/database/users.json\")))}')"

# عدد الأكواد
python3 -c "import json; print(f'Codes: {len(json.load(open(\"/app/backend/database/codes.json\")))}')"

# عدد التذاكر
python3 -c "import json; print(f'Tickets: {len(json.load(open(\"/app/backend/database/tickets.json\")))}')"
```

## 🔍 البحث في البيانات

### البحث عن مستخدم بالإيميل:
```bash
python3 << 'EOF'
import json
email = "majddary965@gmail.com"
users = json.load(open("/app/backend/database/users.json"))
user = next((u for u in users if u["email"] == email), None)
if user:
    print(f"User found: {user['name']} ({user['email']})")
else:
    print("User not found")
EOF
```

### البحث عن أكواد بلغة معينة:
```bash
python3 << 'EOF'
import json
language = "Python"
codes = json.load(open("/app/backend/database/codes.json"))
filtered = [c for c in codes if c["language"] == language]
print(f"Found {len(filtered)} {language} codes")
EOF
```

## ⚠️ ملاحظات هامة

1. **عدم تعديل الملفات يدوياً**: لا تعدل الملفات أثناء تشغيل السيرفر
2. **الصلاحيات**: تأكد أن المجلد قابل للقراءة والكتابة
3. **الترميز**: جميع الملفات بترميز UTF-8 لدعم العربية
4. **النسخ الاحتياطي**: احفظ نسخ احتياطية بانتظام

## 🚀 الاستخدام على استضافات أخرى

### على استضافة مشتركة (Shared Hosting):
1. ارفع مجلد `backend` كامل
2. تأكد أن Python 3.11+ مثبت
3. شغل `pip install -r requirements.txt`
4. شغل `python server.py`

### على VPS:
```bash
# 1. رفع الملفات
scp -r /app/backend user@your-vps:/var/www/dari-code/

# 2. تثبيت المتطلبات
ssh user@your-vps
cd /var/www/dari-code/backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# 3. تشغيل السيرفر
uvicorn server:app --host 0.0.0.0 --port 8001
```

### على Docker:
```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY backend/ /app/
RUN pip install -r requirements.txt
VOLUME /app/database
CMD ["uvicorn", "server:app", "--host", "0.0.0.0", "--port", "8001"]
```

## 📱 الوصول للبيانات من التطبيق

جميع APIs تعمل بنفس الطريقة، فقط غير الـ URL:

```javascript
// بدلاً من
const API = "https://support-chat-upgrade.preview.emergentagent.com/api";

// استخدم
const API = "https://your-domain.com/api";
```

## 🎉 المميزات

- ✅ لا حاجة لـ MongoDB أو أي قاعدة بيانات خارجية
- ✅ سهولة النقل والنسخ الاحتياطي
- ✅ يعمل على أي سيرفر يدعم Python
- ✅ ملفات JSON سهلة القراءة والتعديل
- ✅ دعم كامل للعربية (UTF-8)
- ✅ حذف تلقائي للبيانات المرتبطة (Cascade Delete)

---

**dari-code.com** - موقع الأكواد البرمجية
