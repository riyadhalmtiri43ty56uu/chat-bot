import request from "supertest";
import app from "../../server";
import { prisma } from "../utils/prismaClient";
import {
  describe,
  it,
  expect,
  beforeAll,
  afterAll,
  beforeEach,
  afterEach,
} from "@jest/globals";

describe("Message API Tests", () => {
  // المستخدم الافتراضي الذي يستخدمه requireAuth في بيئة الاختبار
  const defaultTestUser = {
    id: "test-user-id", // نفس المعرف المستخدم في requireAuth
    name: "Test User",
    email: "test@example.com",
    googleId: "test-google-id",
    phone: "",
  };

  // مستخدم آخر للاختبارات التي تحتاج تصفية
  const testUserData = {
    id: "msg-test-user-id",
    name: "Message Test User",
    email: "msgtest@example.com",
    googleId: "msg-test-google-id",
    phone: "",
  };

  beforeAll(async () => {
    // تنظيف كامل أولاً
    await prisma.message.deleteMany({});
    await prisma.user.deleteMany({});

    // إنشاء المستخدم الافتراضي الذي يستخدمه requireAuth
    await prisma.user.create({ data: defaultTestUser });

    // إنشاء مستخدم إضافي للاختبارات
    await prisma.user.create({ data: testUserData });
  });

  beforeEach(async () => {
    // تنظيف الرسائل فقط قبل كل اختبار
    await prisma.message.deleteMany({});
  });

  afterEach(async () => {
    // تنظيف إضافي بعد كل اختبار
    await prisma.message.deleteMany({});
  });

  afterAll(async () => {
    // تنظيف نهائي
    await prisma.message.deleteMany({});
    await prisma.user.deleteMany({});
    await prisma.$disconnect();
  });

  describe("POST /messages", () => {
    it("should create a new message successfully", async () => {
      const res = await request(app)
        .post("/messages")
        .send({ content: "Hello from a clean test!" })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.content).toBe("Hello from a clean test!");
      expect(res.body.data.user_id).toBe(defaultTestUser.id);
    });
  });

  describe("GET /messages", () => {
    it("should return paginated messages", async () => {
      // إنشاء رسائل للاختبار
      await prisma.message.create({
        data: { content: "Msg 1", user_id: testUserData.id },
      });
      await prisma.message.create({
        data: { content: "Msg 2", user_id: testUserData.id },
      });

      const res = await request(app).get("/messages?page=1").expect(200);

      // التحقق من وجود البيانات
      expect(res.body.data).toBeDefined();
      expect(res.body.data.length).toBeGreaterThanOrEqual(2);
    });

    it("should filter messages by userId", async () => {
      // إنشاء رسالة للمستخدم المحدد
      await prisma.message.create({
        data: { content: "My Message", user_id: testUserData.id },
      });

      // إنشاء مستخدم آخر ورسالة له للتأكد من التصفية
      const otherUser = await prisma.user.create({
        data: {
          id: "other-msg-test-user",
          name: "Other User",
          email: "other-msg@example.com",
          googleId: "other-msg-google",
          phone: "",
        },
      });

      await prisma.message.create({
        data: { content: "Other Message", user_id: otherUser.id },
      });

      const res = await request(app)
        .get(`/messages?userId=${testUserData.id}`)
        .expect(200);

      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
      expect(
        res.body.data.every((msg: any) => msg.user_id === testUserData.id)
      ).toBe(true);

      // تنظيف المستخدم الإضافي
      await prisma.user.delete({ where: { id: otherUser.id } });
    });
  });

  describe("DELETE /messages/:id", () => {
    it("should delete own message successfully", async () => {
      // إنشاء رسالة بمعرف المستخدم الافتراضي المستخدم في بيئة الاختبار
      const testMessage = await prisma.message.create({
        data: {
          content: "Message to delete",
          user_id: defaultTestUser.id, // استخدام المستخدم الافتراضي
        },
      });

      const res = await request(app)
        .delete(`/messages/${testMessage.id}`)
        .expect(200);

      expect(res.body.success).toBe(true);
    });
  });
});
