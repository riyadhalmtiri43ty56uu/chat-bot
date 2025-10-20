import { createMessage, deleteMessage } from "../services/message.service";
import { prisma } from "../utils/prismaClient";
import { describe, it, expect, beforeEach, afterEach } from "@jest/globals";

describe("message.service", () => {
  let userId: string;

  beforeEach(async () => {
    // تنظيف أولاً
    await prisma.message.deleteMany({});
    await prisma.user.deleteMany({});

    // ثم أنشئ مستخدم جديد
    const user = await prisma.user.create({
      data: {
        name: "Service Test User",
        email: `service-${Date.now()}@test.com`,
        googleId: `service-${Date.now()}`,
        phone: "",
      },
    });
    userId = user.id;
  });

  afterEach(async () => {
    // تنظيف بعد كل اختبار
    await prisma.message.deleteMany({});
    await prisma.user.deleteMany({});
  });

  it("should throw error if content is empty", async () => {
    await expect(createMessage("", userId)).rejects.toThrow(
      "Message content cannot be empty"
    );
  });

  it("should create a message successfully", async () => {
    const message = await createMessage("Test message", userId);
    expect(message.content).toBe("Test message");
    expect(message.user_id).toBe(userId);
  });

  it("should delete a message successfully", async () => {
    // أنشئ رسالة أولاً
    const message = await createMessage("To be deleted", userId);

    // تأكد من أن الرسالة موجودة
    const exists = await prisma.message.findUnique({
      where: { id: message.id },
    });
    expect(exists).toBeTruthy();

    // ثم احذفها
    const deleted = await deleteMessage(message.id);

    expect(deleted.deleted_at).not.toBeNull();
  });
});
