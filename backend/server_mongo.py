from fastapi import FastAPI, APIRouter, HTTPException, Depends
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
from passlib.context import CryptContext
import jwt
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# JWT settings
SECRET_KEY = os.environ.get('SECRET_KEY', 'your-secret-key-change-this-in-production')
ALGORITHM = "HS256"

# Security
security = HTTPBearer()

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# Models
class UserRegister(BaseModel):
    email: str
    password: str
    name: str

class UserLogin(BaseModel):
    email: str
    password: str

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    name: str
    is_owner: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserUpdate(BaseModel):
    email: Optional[str] = None
    name: Optional[str] = None
    password: Optional[str] = None

class Message(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    sender_id: str
    sender_name: str
    message: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Ticket(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    user_name: str
    user_email: str
    subject: str
    messages: List[Message] = []
    status: str = "open"  # open, closed
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TicketCreate(BaseModel):
    subject: str
    message: str

class MessageCreate(BaseModel):
    message: str

class Code(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    code: str
    language: str  # Python, JavaScript, HTML, CSS, Java, SQL
    added_by: str  # user_id
    added_by_name: str
    added_by_email: str = ""
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CodeCreate(BaseModel):
    name: str
    description: str
    code: str
    language: str

# Helper functions
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict):
    to_encode = data.copy()
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        user = await db.users.find_one({"id": user_id}, {"_id": 0})
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

# Initialize default codes on startup
@app.on_event("startup")
async def startup_event():
    # Create owner account if not exists
    owner_email = "majddary965@gmail.com"
    owner = await db.users.find_one({"email": owner_email})
    if not owner:
        owner_data = {
            "id": str(uuid.uuid4()),
            "email": owner_email,
            "name": "Admin",
            "password": get_password_hash("Mmaa3551"),
            "is_owner": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.users.insert_one(owner_data)
        logger.info(f"Owner account created: {owner_email}")
    
    # Initialize codes if empty
    count = await db.codes.count_documents({})
    if count == 0:
        default_codes = [
            # Python (5 codes)
            {"name": "دالة حساب المجموع", "description": "دالة بسيطة لحساب مجموع رقمين", "code": "def sum_numbers(a, b):\n    return a + b\n\nresult = sum_numbers(5, 3)\nprint(result)  # 8", "language": "Python"},
            {"name": "دالة عكس النص", "description": "دالة لعكس ترتيب النص", "code": "def reverse_string(text):\n    return text[::-1]\n\nresult = reverse_string('مرحبا')\nprint(result)", "language": "Python"},
            {"name": "فحص العدد الزوجي", "description": "دالة للتحقق من أن العدد زوجي", "code": "def is_even(number):\n    return number % 2 == 0\n\nprint(is_even(4))  # True\nprint(is_even(5))  # False", "language": "Python"},
            {"name": "حساب المضروب", "description": "دالة لحساب المضروب (Factorial)", "code": "def factorial(n):\n    if n == 0 or n == 1:\n        return 1\n    return n * factorial(n-1)\n\nprint(factorial(5))  # 120", "language": "Python"},
            {"name": "إيجاد أكبر عدد", "description": "دالة لإيجاد أكبر عدد في قائمة", "code": "def find_max(numbers):\n    return max(numbers)\n\nnums = [3, 7, 2, 9, 1]\nprint(find_max(nums))  # 9", "language": "Python"},
            
            # JavaScript (5 codes)
            {"name": "تحويل النص لأحرف كبيرة", "description": "دالة لتحويل النص إلى أحرف كبيرة", "code": "function toUpperCase(text) {\n    return text.toUpperCase();\n}\n\nconsole.log(toUpperCase('hello'));  // HELLO", "language": "JavaScript"},
            {"name": "فلترة الأعداد الزوجية", "description": "فلترة الأرقام الزوجية من مصفوفة", "code": "function filterEven(numbers) {\n    return numbers.filter(num => num % 2 === 0);\n}\n\nconsole.log(filterEven([1,2,3,4,5,6]));  // [2,4,6]", "language": "JavaScript"},
            {"name": "دالة التأخير (Promise)", "description": "دالة للتأخير باستخدام Promise", "code": "function delay(ms) {\n    return new Promise(resolve => setTimeout(resolve, ms));\n}\n\nasync function demo() {\n    console.log('Start');\n    await delay(2000);\n    console.log('After 2 seconds');\n}\n\ndemo();", "language": "JavaScript"},
            {"name": "حساب المتوسط", "description": "حساب المتوسط الحسابي لمصفوفة أرقام", "code": "function average(numbers) {\n    const sum = numbers.reduce((a, b) => a + b, 0);\n    return sum / numbers.length;\n}\n\nconsole.log(average([1,2,3,4,5]));  // 3", "language": "JavaScript"},
            {"name": "إزالة التكرارات", "description": "إزالة العناصر المكررة من المصفوفة", "code": "function removeDuplicates(arr) {\n    return [...new Set(arr)];\n}\n\nconsole.log(removeDuplicates([1,2,2,3,4,4,5]));  // [1,2,3,4,5]", "language": "JavaScript"},
            
            # HTML (5 codes)
            {"name": "نموذج تسجيل بسيط", "description": "نموذج HTML بسيط للتسجيل", "code": "<form>\n    <label for='name'>الاسم:</label>\n    <input type='text' id='name' name='name'>\n    <label for='email'>البريد:</label>\n    <input type='email' id='email' name='email'>\n    <button type='submit'>تسجيل</button>\n</form>", "language": "HTML"},
            {"name": "قائمة منسدلة", "description": "قائمة اختيارات منسدلة", "code": "<select>\n    <option value='1'>الخيار الأول</option>\n    <option value='2'>الخيار الثاني</option>\n    <option value='3'>الخيار الثالث</option>\n</select>", "language": "HTML"},
            {"name": "جدول بيانات", "description": "جدول HTML بسيط", "code": "<table border='1'>\n    <tr>\n        <th>الاسم</th>\n        <th>العمر</th>\n    </tr>\n    <tr>\n        <td>أحمد</td>\n        <td>25</td>\n    </tr>\n    <tr>\n        <td>سارة</td>\n        <td>22</td>\n    </tr>\n</table>", "language": "HTML"},
            {"name": "بطاقة منتج", "description": "بطاقة عرض منتج", "code": "<div class='card'>\n    <img src='product.jpg' alt='منتج'>\n    <h3>اسم المنتج</h3>\n    <p>وصف المنتج هنا</p>\n    <span>السعر: 100 ريال</span>\n    <button>شراء</button>\n</div>", "language": "HTML"},
            {"name": "فيديو مضمن", "description": "تضمين فيديو في الصفحة", "code": "<video width='320' height='240' controls>\n    <source src='movie.mp4' type='video/mp4'>\n    المتصفح لا يدعم الفيديو\n</video>", "language": "HTML"},
            
            # CSS (5 codes)
            {"name": "تنسيق الزر", "description": "تنسيق زر جميل", "code": ".button {\n    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);\n    color: white;\n    padding: 12px 24px;\n    border: none;\n    border-radius: 8px;\n    cursor: pointer;\n    transition: transform 0.2s;\n}\n\n.button:hover {\n    transform: scale(1.05);\n}", "language": "CSS"},
            {"name": "تنسيق البطاقة", "description": "بطاقة بظل جميل", "code": ".card {\n    background: white;\n    border-radius: 12px;\n    box-shadow: 0 4px 6px rgba(0,0,0,0.1);\n    padding: 20px;\n    transition: box-shadow 0.3s;\n}\n\n.card:hover {\n    box-shadow: 0 10px 20px rgba(0,0,0,0.15);\n}", "language": "CSS"},
            {"name": "تنسيق مركزي (Flexbox)", "description": "توسيط العناصر", "code": ".container {\n    display: flex;\n    justify-content: center;\n    align-items: center;\n    height: 100vh;\n}", "language": "CSS"},
            {"name": "رسوم متحركة للتحميل", "description": "دائرة تحميل متحركة", "code": "@keyframes spin {\n    0% { transform: rotate(0deg); }\n    100% { transform: rotate(360deg); }\n}\n\n.loader {\n    border: 4px solid #f3f3f3;\n    border-top: 4px solid #3498db;\n    border-radius: 50%;\n    width: 40px;\n    height: 40px;\n    animation: spin 1s linear infinite;\n}", "language": "CSS"},
            {"name": "تنسيق Grid", "description": "شبكة عرض العناصر", "code": ".grid-container {\n    display: grid;\n    grid-template-columns: repeat(3, 1fr);\n    gap: 20px;\n    padding: 20px;\n}\n\n@media (max-width: 768px) {\n    .grid-container {\n        grid-template-columns: 1fr;\n    }\n}", "language": "CSS"},
            
            # Java (5 codes)
            {"name": "دالة حساب المساحة", "description": "حساب مساحة المستطيل", "code": "public class Rectangle {\n    public static double area(double length, double width) {\n        return length * width;\n    }\n    \n    public static void main(String[] args) {\n        System.out.println(area(5, 3));  // 15.0\n    }\n}", "language": "Java"},
            {"name": "فحص العدد الأولي", "description": "التحقق من أن العدد أولي", "code": "public class PrimeCheck {\n    public static boolean isPrime(int n) {\n        if (n <= 1) return false;\n        for (int i = 2; i <= Math.sqrt(n); i++) {\n            if (n % i == 0) return false;\n        }\n        return true;\n    }\n    \n    public static void main(String[] args) {\n        System.out.println(isPrime(17));  // true\n    }\n}", "language": "Java"},
            {"name": "ترتيب المصفوفة", "description": "ترتيب المصفوفة تصاعدياً", "code": "import java.util.Arrays;\n\npublic class SortArray {\n    public static void main(String[] args) {\n        int[] numbers = {5, 2, 8, 1, 9};\n        Arrays.sort(numbers);\n        System.out.println(Arrays.toString(numbers));\n    }\n}", "language": "Java"},
            {"name": "عكس النص", "description": "عكس ترتيب النص", "code": "public class ReverseString {\n    public static String reverse(String str) {\n        return new StringBuilder(str).reverse().toString();\n    }\n    \n    public static void main(String[] args) {\n        System.out.println(reverse(\"Hello\"));  // olleH\n    }\n}", "language": "Java"},
            {"name": "حساب المتوسط", "description": "حساب متوسط الأرقام", "code": "public class Average {\n    public static double calculateAverage(int[] numbers) {\n        int sum = 0;\n        for (int num : numbers) {\n            sum += num;\n        }\n        return (double) sum / numbers.length;\n    }\n    \n    public static void main(String[] args) {\n        int[] nums = {10, 20, 30, 40, 50};\n        System.out.println(calculateAverage(nums));  // 30.0\n    }\n}", "language": "Java"},
            
            # SQL (5 codes)
            {"name": "إنشاء جدول المستخدمين", "description": "إنشاء جدول قاعدة بيانات", "code": "CREATE TABLE users (\n    id INT PRIMARY KEY AUTO_INCREMENT,\n    name VARCHAR(100) NOT NULL,\n    email VARCHAR(100) UNIQUE NOT NULL,\n    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP\n);", "language": "SQL"},
            {"name": "إضافة مستخدم جديد", "description": "إدراج مستخدم في الجدول", "code": "INSERT INTO users (name, email)\nVALUES ('أحمد محمد', 'ahmed@example.com');", "language": "SQL"},
            {"name": "البحث عن المستخدمين", "description": "استعلام لعرض المستخدمين", "code": "SELECT * FROM users\nWHERE name LIKE '%أحمد%'\nORDER BY created_at DESC;", "language": "SQL"},
            {"name": "تحديث بيانات المستخدم", "description": "تعديل بيانات مستخدم", "code": "UPDATE users\nSET email = 'newemail@example.com'\nWHERE id = 1;", "language": "SQL"},
            {"name": "الربط بين الجداول (Join)", "description": "ربط جدولين", "code": "SELECT users.name, orders.total\nFROM users\nINNER JOIN orders ON users.id = orders.user_id\nWHERE orders.total > 100;", "language": "SQL"},
        ]
        
        for code_data in default_codes:
            code_obj = {
                "id": str(uuid.uuid4()),
                "name": code_data["name"],
                "description": code_data["description"],
                "code": code_data["code"],
                "language": code_data["language"],
                "added_by": "system",
                "added_by_name": "النظام",
                "added_by_email": "system@dari-code.com",
                "created_at": datetime.now(timezone.utc).isoformat()
            }
            await db.codes.insert_one(code_obj)
        
        logger.info("Initialized 30 default codes")

# Auth Routes
@api_router.post("/register")
async def register(user_data: UserRegister):
    # Check if user exists
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="البريد الإلكتروني مستخدم بالفعل")
    
    user_dict = {
        "id": str(uuid.uuid4()),
        "email": user_data.email,
        "name": user_data.name,
        "password": get_password_hash(user_data.password),
        "is_owner": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user_dict)
    
    token = create_access_token({"sub": user_dict["id"]})
    
    return {
        "token": token,
        "user": {
            "id": user_dict["id"],
            "email": user_dict["email"],
            "name": user_dict["name"],
            "is_owner": user_dict["is_owner"]
        }
    }

@api_router.post("/login")
async def login(login_data: UserLogin):
    user = await db.users.find_one({"email": login_data.email})
    if not user or not verify_password(login_data.password, user["password"]):
        raise HTTPException(status_code=401, detail="البريد الإلكتروني أو كلمة المرور غير صحيحة")
    
    token = create_access_token({"sub": user["id"]})
    
    return {
        "token": token,
        "user": {
            "id": user["id"],
            "email": user["email"],
            "name": user["name"],
            "is_owner": user.get("is_owner", False)
        }
    }

# Codes Routes
@api_router.get("/codes")
async def get_codes(language: Optional[str] = None, search: Optional[str] = None):
    query = {}
    if language:
        query["language"] = language
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}}
        ]
    
    codes = await db.codes.find(query, {"_id": 0}).to_list(1000)
    # Hide email for regular users
    for code in codes:
        if "added_by_email" in code:
            del code["added_by_email"]
    return codes

@api_router.post("/codes")
async def create_code(code_data: CodeCreate, current_user: dict = Depends(get_current_user)):
    code_dict = {
        "id": str(uuid.uuid4()),
        "name": code_data.name,
        "description": code_data.description,
        "code": code_data.code,
        "language": code_data.language,
        "added_by": current_user["id"],
        "added_by_name": current_user["name"],
        "added_by_email": current_user["email"],
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.codes.insert_one(code_dict)
    # Remove email before returning
    del code_dict["added_by_email"]
    return code_dict

# Support/Tickets Routes
@api_router.get("/tickets")
async def get_tickets(current_user: dict = Depends(get_current_user)):
    if current_user.get("is_owner"):
        # Owner sees all tickets
        tickets = await db.tickets.find({}, {"_id": 0}).to_list(1000)
    else:
        # Users see only their tickets
        tickets = await db.tickets.find({"user_id": current_user["id"]}, {"_id": 0}).to_list(1000)
    
    return tickets

@api_router.post("/tickets")
async def create_ticket(ticket_data: TicketCreate, current_user: dict = Depends(get_current_user)):
    try:
        first_message = Message(
            sender_id=current_user["id"],
            sender_name=current_user["name"],
            message=ticket_data.message
        )
        
        ticket_dict = {
            "id": str(uuid.uuid4()),
            "user_id": current_user["id"],
            "user_name": current_user["name"],
            "user_email": current_user["email"],
            "subject": ticket_data.subject,
            "messages": [first_message.model_dump()],
            "status": "open",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        
        # Serialize datetime in messages
        for msg in ticket_dict["messages"]:
            msg["timestamp"] = msg["timestamp"].isoformat()
        
        await db.tickets.insert_one(ticket_dict)
        return ticket_dict
    except Exception as e:
        logger.error(f"Error creating ticket: {str(e)}")
        raise HTTPException(status_code=500, detail=f"خطأ في إنشاء التذكرة: {str(e)}")

@api_router.post("/tickets/{ticket_id}/message")
async def add_message(ticket_id: str, message_data: MessageCreate, current_user: dict = Depends(get_current_user)):
    ticket = await db.tickets.find_one({"id": ticket_id}, {"_id": 0})
    if not ticket:
        raise HTTPException(status_code=404, detail="التذكرة غير موجودة")
    
    # Check permissions
    if not current_user.get("is_owner") and ticket["user_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="غير مصرح لك")
    
    new_message = Message(
        sender_id=current_user["id"],
        sender_name=current_user["name"],
        message=message_data.message
    )
    
    new_msg_dict = new_message.model_dump()
    new_msg_dict["timestamp"] = new_msg_dict["timestamp"].isoformat()
    
    await db.tickets.update_one(
        {"id": ticket_id},
        {"$push": {"messages": new_msg_dict}}
    )
    
    return {"success": True, "message": new_msg_dict}

@api_router.delete("/tickets/{ticket_id}")
async def delete_ticket(ticket_id: str, current_user: dict = Depends(get_current_user)):
    ticket = await db.tickets.find_one({"id": ticket_id}, {"_id": 0})
    if not ticket:
        raise HTTPException(status_code=404, detail="التذكرة غير موجودة")
    
    # Only ticket owner or admin can delete
    if not current_user.get("is_owner") and ticket["user_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="غير مصرح لك")
    
    result = await db.tickets.delete_one({"id": ticket_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="فشل الحذف")
    
    return {"success": True, "message": "تم حذف التذكرة بنجاح"}

@api_router.put("/tickets/{ticket_id}/close")
async def close_ticket(ticket_id: str, current_user: dict = Depends(get_current_user)):
    ticket = await db.tickets.find_one({"id": ticket_id}, {"_id": 0})
    if not ticket:
        raise HTTPException(status_code=404, detail="التذكرة غير موجودة")
    
    if not current_user.get("is_owner"):
        raise HTTPException(status_code=403, detail="فقط المالك يمكنه إغلاق التذاكر")
    
    await db.tickets.update_one(
        {"id": ticket_id},
        {"$set": {"status": "closed"}}
    )
    
    return {"success": True, "message": "تم إغلاق التذكرة"}

# Admin Routes
@api_router.get("/admin/users")
async def get_all_users(current_user: dict = Depends(get_current_user)):
    if not current_user.get("is_owner"):
        raise HTTPException(status_code=403, detail="غير مصرح لك")
    
    users = await db.users.find({}, {"_id": 0, "password": 0}).to_list(1000)
    return users

@api_router.delete("/admin/users/{user_id}")
async def delete_user(user_id: str, current_user: dict = Depends(get_current_user)):
    if not current_user.get("is_owner"):
        raise HTTPException(status_code=403, detail="غير مصرح لك")
    
    # Don't allow deleting yourself
    if user_id == current_user["id"]:
        raise HTTPException(status_code=400, detail="لا يمكنك حذف حسابك الخاص")
    
    result = await db.users.delete_one({"id": user_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="المستخدم غير موجود")
    
    # Delete user's codes and tickets
    await db.codes.delete_many({"added_by": user_id})
    await db.tickets.delete_many({"user_id": user_id})
    
    return {"success": True, "message": "تم حذف المستخدم بنجاح"}

@api_router.get("/admin/codes")
async def get_all_codes_admin(current_user: dict = Depends(get_current_user)):
    if not current_user.get("is_owner"):
        raise HTTPException(status_code=403, detail="غير مصرح لك")
    
    # Return all codes with email for admin
    codes = await db.codes.find({}, {"_id": 0}).to_list(1000)
    return codes

@api_router.delete("/admin/codes/{code_id}")
async def delete_code(code_id: str, current_user: dict = Depends(get_current_user)):
    if not current_user.get("is_owner"):
        raise HTTPException(status_code=403, detail="غير مصرح لك")
    
    result = await db.codes.delete_one({"id": code_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="الكود غير موجود")
    
    return {"success": True, "message": "تم حذف الكود بنجاح"}

@api_router.put("/admin/profile")
async def update_admin_profile(profile_data: UserUpdate, current_user: dict = Depends(get_current_user)):
    if not current_user.get("is_owner"):
        raise HTTPException(status_code=403, detail="غير مصرح لك")
    
    update_data = {}
    if profile_data.email:
        # Check if email already exists
        existing = await db.users.find_one({"email": profile_data.email, "id": {"$ne": current_user["id"]}})
        if existing:
            raise HTTPException(status_code=400, detail="البريد الإلكتروني مستخدم بالفعل")
        update_data["email"] = profile_data.email
    
    if profile_data.name:
        update_data["name"] = profile_data.name
    
    if profile_data.password:
        update_data["password"] = get_password_hash(profile_data.password)
    
    if update_data:
        await db.users.update_one(
            {"id": current_user["id"]},
            {"$set": update_data}
        )
    
    # Return updated user
    updated_user = await db.users.find_one({"id": current_user["id"]}, {"_id": 0, "password": 0})
    return updated_user

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
