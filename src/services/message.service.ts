import { prisma } from "../utils/prismaClient";
import { getIO } from "../utils/socket";

/**
 * إنشاء رسالة جديدة
 */
export const createMessage = async (content: string, userId: string) => {
  if (!content || content.trim() === "") {
    throw new Error("Message content cannot be empty");
  }

  // حفظ الرسالة في قاعدة البيانات
  const message = await prisma.message.create({
    data: {
      content: content.trim(),
      user_id: userId, // ربط الرسالة بالمستخدم
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  // بث الحدث لجميع المتصلين (ما عدا وقت الاختبار)
  if (process.env.NODE_ENV !== "test") {
    try {
      const io = getIO();
      io.emit("newMessage", message);
    } catch (error) {
      console.error("Socket emission failed:", error);
    }
  }

  return message;
};

/**
 * جلب الرسائل (مع ترقيم الصفحات)
 */
export const getMessages = async (page: number = 1, userId?: string) => {
  const take = 10;
  const skip = (page - 1) * take;

  const whereClause: any = { deleted_at: null };

  if (userId) {
    whereClause.user_id = userId;
  }

  const messages = await prisma.message.findMany({
    where: whereClause,
    take,
    skip,
    orderBy: { created_at: "desc" },
    include: {
      user: { select: { id: true, name: true, email: true } },
    },
  });

  const total = await prisma.message.count({ where: whereClause });
  const totalPages = Math.ceil(total / take);

  return {
    data: messages,
    meta: {
      page,
      perPage: take,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
};

/**
 * حذف رسالة (Soft Delete)
 */
export const deleteMessage = async (messageId: string) => {
  const message = await prisma.message.update({
    where: { id: messageId },
    data: { deleted_at: new Date() },
  });

  if (process.env.NODE_ENV !== "test") {
    try {
      const io = getIO();
      io.emit("messageDeleted", {
        id: messageId,
        deleted_at: message.deleted_at,
      });
    } catch (error) {
      console.error("Socket emission failed:", error);
    }
  }

  return message;
};
