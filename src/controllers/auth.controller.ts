import { error } from "console";
import { Request, Response } from "express";
import passport from "passport";

// عرض بيانات المستخدم الحالي
export const getCurrentUser = (req: Request, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  res.json(req.user);
};

// تسجيل الخروج
export const logout = (req: Request, res: Response) => {
  req.logOut(() => {
    res.json({ message: "Logged out successfully" });
  });
};
