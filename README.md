مشروع محادثة لحظية مع Google OAuth

التقنيات: Node.js + TypeScript + PostgreSQL + Socket.IO + Google OAuth

الميزات الأساسية:

تسجيل الدخول عبر Google OAuth 2.0

رسائل لحظية لجميع المستخدمين المتصلين

قاعدة بيانات PostgreSQL مع Prisma

ترقيم الرسائل (10 رسائل/صفحة)

حذف رسائل المستخدم فقط (Soft Delete)

تغطية اختبارات ≥ 92% باستخدام Jest

🔹 خطوات التشغيل

استنساخ المشروع:

git clone https://github.com/riyadhalmtiri43ty56uu/chat-bot.git
cd chat-bot


تثبيت الحزم:

npm install


إعداد متغيرات البيئة (.env):

DATABASE_URL="postgresql://username:password@localhost:5432/chat_test"
PORT=5001
NODE_ENV=development
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
SESSION_SECRET=your_secure_random_session_secret_here


إعداد قاعدة البيانات:

createdb chat_test
npx prisma migrate dev
npx prisma generate


تشغيل السيرفر:

npm run dev
# يعمل على http://localhost:5001

🔹 اختبار التطبيق

تسجيل الدخول عبر Google → توجيه إلى /chat.html

إرسال واستقبال الرسائل لحظيًا

حذف رسائلك فقط

اختبارات API باستخدام curl:
# جلب المستخدم الحالي
curl http://localhost:5001/auth/me --cookie "connect.sid=YOUR_SESSION_COOKIE"

# جلب الرسائل (صفحة 1)
curl http://localhost:5001/messages?page=1 --cookie "connect.sid=YOUR_SESSION_COOKIE"

# إرسال رسالة
curl -X POST http://localhost:5001/messages \
  -H "Content-Type: application/json" \
  -d '{"content":"Hello World"}' \
  --cookie "connect.sid=YOUR_SESSION_COOKIE"

# حذف رسالة
curl -X DELETE http://localhost:5001/messages/{messageId} \
  --cookie "connect.sid=YOUR_SESSION_COOKIE"

🔹 أهم المسارات (Endpoints)

المصادقة:

GET /auth/google → بدء تسجيل الدخول

GET /auth/google/callback → استدعاء Google OAuth

GET /auth/me → جلب المستخدم الحالي

POST /auth/logout → تسجيل الخروج

الرسائل:

GET /messages → جلب الرسائل مع ترقيم

POST /messages → إنشاء رسالة جديدة

DELETE /messages/:id → حذف رسالة (Soft Delete)

WebSocket Events:

newMessage → عند إنشاء رسالة جديدة

messageDeleted → عند حذف رسالة

welcome → عند اتصال مستخدم جديد

🔹 هيكل المشروع
src/
├── config/        # إعدادات OAuth
├── controllers/   # التحكم بالطلبات
├── middlewares/   # Middleware للأمان
├── routes/        # مسارات API
├── services/      # منطق الأعمال
├── utils/         # دوال مساعدة
└── tests/         # اختبارات
prisma/             # قاعدة البيانات والهجرات
public/             # صفحات HTML
server.ts           # نقطة البداية للتطبيق

🔹 نشر المشروع للإنتاج

ضبط متغيرات البيئة للإنتاج

تشغيل الهجرات: npx prisma migrate deploy

بناء المشروع: npm run build

تشغيل السيرفر: npm start

🔹 ملاحظات أمان مهمة

لا تقم بعمل commit لملف .env

استخدم HTTPS في الإنتاج

SESSION_SECRET قوي وسري

تحقق من CORS و Google OAuth URI للإنتاج
