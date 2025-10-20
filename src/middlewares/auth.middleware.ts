import { Request, Response, NextFunction } from "express";

export const requireAuth = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // في بيئة الاختبار فقط، نضيف مستخدمًا وهميًا
  if (process.env.NODE_ENV === "test") {
    req.user = {
      id: "test-user-id",
      name: "Test User",
      email: "test@example.com",
      googleId: "test-google-id",
    };
    return next();
  }

  // في بيئة التطوير أو الإنتاج
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized: Please log in first" });
  }

  next();
};
