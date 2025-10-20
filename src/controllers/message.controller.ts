import { Request, Response } from "express";
import {
  getMessages,
  createMessage,
  deleteMessage,
} from "../services/message.service";

// إرسال رسالة جديدة
export const createMessageUser = async (req: Request, res: Response) => {
  const { content } = req.body;
  // console.log("USER FROM SESSION:", req.user);

  // التحقق من أن content موجود وغير فارغ
  if (!content || typeof content !== "string" || content.trim().length === 0) {
    return res.status(400).json({
      success: false,
      error: "Message content is required and cannot be empty",
    });
  }

  // الحصول على user_id من الجلسة — وليس من العميل!
  const userId = (req.user as any)?.id;

  if (!userId) {
    return res
      .status(401)
      .json({ error: "Unauthorized: User not found in session" });
  }

  try {
    const message = await createMessage(content, userId);

    res.status(201).json({
      success: true,
      data: message,
      message: "Message created successfully",
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message || "Failed to create message",
    });
  }
};

// جلب الرسائل
export const getAllMessages = async (req: Request, res: Response) => {
  // استخراج query parameters
  let page = parseInt(req.query.page as string) || 1;

  // تأكد من أن page موجب
  if (page < 1) {
    page = 1;
  }
  const userId = req.query.userId as string | undefined;

  try {
    const result = await getMessages(page, userId);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: "Failed to fetch messages",
    });
  }
};

// حذف رسالة
export const deleteMessageUser = async (req: Request, res: Response) => {
  const messageId = req.params.id;

  try {
    // استدعاء دالة الحذف
    const deleteMessageUser = await deleteMessage(messageId);

    res.status(200).json({
      success: true,
      data: deleteMessageUser,
      message: "Message deleted successfully",
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || "Failed to delete message",
    });
  }
};
