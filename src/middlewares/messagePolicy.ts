// ـ Middleware سيتحقق من ان المستخدم الحالي هو صاحب الرسالة قبل السماح له بحذفها
import { Request, Response, NextFunction } from "express";
import { prisma } from "../utils/prismaClient";

export const canDeleteMessage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // استخرج معرف الرسالة من الرابط
  const messageId = req.params.id;

  //تحقق ان المستخدم مسجل الدخول
  const userId = (req.user as any)?.id;
  if (!userId) {
    return res.status(404).json({ error: "Unauthorized: Please log in" });
  }

  // ابحث عن الرسالة في قاعدة البيانات
  const message = await prisma.message.findUnique({
    where: { id: messageId },
  });

  if (!message) {
    return res.status(404).json({ error: "Message not found" });
  }

  // تحقق ان المستخدم هو صاحب الرسالة
  if (message.user_id !== userId) {
    return res.status(403).json({
      error: "Forbidden: You can only delete your own messages",
    });
  }

  // اذا نجحت كل الشروط انتقل الى الخطوة التالية
  next();
};
