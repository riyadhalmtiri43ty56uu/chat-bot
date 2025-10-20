import { Router, Request, Response } from "express";
import passport, { authenticate } from "passport";
import * as autController from "../controllers/auth.controller";

const router = Router();

// بدء عملية التسجيل  Google OAuth
router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
    session: true,
  })
);

// Google OAuth استقبال الرد بعد الموافقة
router.get(
  "/google/callback",
  passport.authenticate("google", {
    failureRedirect: "/auth/login/failed",
    session: true,
  }),
  (req: Request, res: Response) => {
    // التأكد من حفظ المستخدم في الجلسة
    console.log("User logged in:", req.user);

    // أعد صفحة HTML بسيطة مع بيانات المستخدم
    res.send(`
      <h2>Login Successful!</h2>
      <p>Welcome, ${(req.user as any)?.name}</p>
      <p>You can now go to <a href="/chat.html">Chat Page</a></p>
      <script>
        setTimeout(() => {
          window.location.href = '/chat.html';
        }, 2000);
      </script>
    `);
  }
);

// نقطة نهاية لاختبار المستخدم الحالي
router.get("/me", autController.getCurrentUser);

// تسجيل الخروج
router.post("/logout", autController.logout);

// صفحة فشل التسجيل (اختيارية)
router.get("/login/failed", (req: Request, res: Response) => {
  res.status(401).json({ error: "Login failed" });
});

export { router as AuthRouter };
