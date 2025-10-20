import express from "express";
import { baseRouter } from "./src/routes";
import cors from "cors";
import dotenv from "dotenv";
import http from "http";
import helmet from "helmet";
import session from "express-session";
import "./src/config/passport";
import passport from "passport";
import { Server as SocketIOServer } from "socket.io";
import { setIO } from "./src/utils/socket";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;
const server = http.createServer(app);

app.use(
  helmet({
    contentSecurityPolicy:
      process.env.NODE_ENV === "production" ? undefined : false,
  })
);
// Middleware للتعامل مع JSON
app.use(express.json());

// السماح بالاتصال من اي مصدر
app.use(
  cors({
    origin: true, // عنوان الواجهة الأمامية
    credentials: true, // لمرور الكوكي
  })
);

const sessionMiddleware = session({
  secret: process.env.SESSION_SECRET || "fq2fup70inut8mp134151744498",
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false,
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000, // 24 ساعة
  },
});

app.use(sessionMiddleware);

app.use(passport.initialize());
app.use(passport.session());

// Middleware للتشخيص
if (process.env.NODE_ENV === "development") {
  app.use((req, res, next) => {
    console.log("Current environment:", process.env.NODE_ENV);
    console.log("Session ID:", req.sessionID);
    console.log("User in session:", req.user);
    next();
  });
}

app.use("", baseRouter);

// Static files
app.use(express.static("public"));

// انشاء خادم Socket.io
const io = new SocketIOServer(server, {
  cors: {
    origin: "http://localhost:5001",
    credentials: true,
    methods: ["GET", "POST"],
  },
  transports: ["websocket", "polling"],
});

// تعيين io ليكون متاح باي ملف
setIO(io);

// دالة مساعدة لاستخراج الجلسة
const wrap = (middleware: any) => (socket: any, next: any) =>
  middleware(socket.request, {}, next);

// ربط الجلسة مع Socket.IO
io.use(wrap(sessionMiddleware));
io.use(wrap(passport.initialize()));
io.use(wrap(passport.session()));

// التعامل مع اتصالات العملاء
io.on("connection", (socket) => {
  const req = socket.request as any;
  const user = req.user; // المستخدم من Passport

  console.log("Socket connection attempt...");
  console.log("User from socket:", user);

  if (!user) {
    console.log("Unauthorized WebSocket connection — disconnecting...");
    socket.disconnect(true);
    return;
  }

  // تخزين معرف المستخدم
  socket.data.userId = user.id;
  socket.data.userName = user.name;

  console.log(`✅ User connected via WebSocket: ${user.name} (${user.id})`);

  // إرسال رسالة ترحيب للمستخدم
  socket.emit("welcome", {
    message: `Welcome ${user.name}!`,
    user: user,
  });

  // عند انقطاع الاتصال
  socket.on("disconnect", () => {
    console.log(`❌ User disconnected: ${user.name} (${user.id})`);
  });

  // يمكن إضافة أحداث أخرى هنا
  socket.on("ping", () => {
    socket.emit("pong", { time: new Date() });
  });
});

// تشغيل الخادم فقط إذا لم نكن في بيئة الاختبار
let httpServer: any;

if (process.env.NODE_ENV !== "test") {
  httpServer = server.listen(PORT, () => {
    console.log(`🚀 Server is running at http://localhost:${PORT}`);
    console.log(`📝 Environment: ${process.env.NODE_ENV || "development"}`);
    console.log(`🔗 Test the app at: http://localhost:${PORT}/`);
  });
}

export default app;
export { httpServer as server };
