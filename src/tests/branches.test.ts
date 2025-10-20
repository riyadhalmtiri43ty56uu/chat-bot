// src/tests/branches.test.ts
import request from "supertest";
import app from "../../server";
import {
  describe,
  it,
  expect,
  beforeAll,
  afterAll,
  beforeEach,
  afterEach,
  jest,
} from "@jest/globals";
import { prisma } from "../utils/prismaClient";
import { createMessage, getMessages } from "../services/message.service";

describe("Branch Coverage Tests", () => {
  let testUser: any;
  let otherUser: any;
  let defaultUser: any;

  // 📌 إعداد قاعدة البيانات قبل كل الاختبارات
  beforeAll(async () => {
    // تنظيف كامل أولاً
    await prisma.message.deleteMany({});
    await prisma.user.deleteMany({});

    // إنشاء المستخدم الافتراضي الذي يستخدمه requireAuth
    defaultUser = await prisma.user.create({
      data: {
        id: "test-user-id",
        name: "Test User",
        email: "test@example.com",
        googleId: "test-google-id",
        phone: "",
      },
    });

    // إنشاء المستخدمين للاختبارات
    testUser = await prisma.user.create({
      data: {
        id: "branch-test-user-id",
        name: "Branch Test User",
        email: "branch-test@example.com",
        googleId: "branch-google-id",
        phone: "",
      },
    });

    otherUser = await prisma.user.create({
      data: {
        id: "branch-other-user-id",
        name: "Branch Other User",
        email: "branch-other@example.com",
        googleId: "branch-other-google-id",
        phone: "",
      },
    });
  });

  // 🔁 تنظيف الرسائل قبل كل اختبار
  beforeEach(async () => {
    await prisma.message.deleteMany({});
    jest.clearAllMocks();
  });

  // تنظيف إضافي بعد كل اختبار
  afterEach(async () => {
    await prisma.message.deleteMany({});
  });

  // 🧹 تنظيف كل شيء بعد الانتهاء
  afterAll(async () => {
    await prisma.message.deleteMany({});
    await prisma.user.deleteMany({});
    await prisma.$disconnect();
  });

  // ------------------------------------------------------------------------
  describe("Message Service Branches", () => {
    it("should handle empty content validation", async () => {
      await expect(createMessage("   ", testUser.id)).rejects.toThrow(
        "Message content cannot be empty"
      );
    });

    it("should handle getMessages without userId", async () => {
      await createMessage("Message 1", testUser.id);
      await createMessage("Message 2", testUser.id);

      const result = await getMessages(1);
      expect(result.data).toBeDefined();
      expect(result.meta.page).toBe(1);
    });

    it("should handle getMessages with userId", async () => {
      await createMessage("Test", testUser.id);
      const result = await getMessages(1, testUser.id);
      expect(result.data).toBeDefined();
      expect(result.data[0].user_id).toBe(testUser.id);
    });

    it("should handle pagination correctly", async () => {
      // إنشاء 15 رسالة بشكل متسلسل لتجنب مشاكل المفاتيح الخارجية
      for (let i = 0; i < 15; i++) {
        await prisma.message.create({
          data: {
            content: `Pagination Message ${i}`,
            user_id: testUser.id,
          },
        });
      }

      const page1 = await getMessages(1);
      expect(page1.data.length).toBe(10);
      expect(page1.meta.hasNextPage).toBe(true);

      const page2 = await getMessages(2);
      expect(page2.data.length).toBe(5);
      expect(page2.meta.hasPrevPage).toBe(true);
    });

    it("should handle getMessages with high page number", async () => {
      await createMessage("Single message", testUser.id);

      const result = await getMessages(100);
      expect(result.data.length).toBe(0);
      expect(result.meta.hasNextPage).toBe(false);
      expect(result.meta.hasPrevPage).toBe(true);
    });
  });

  // ------------------------------------------------------------------------
  describe("Controller Branches", () => {
    it("should handle missing content type", async () => {
      const res = await request(app)
        .post("/messages")
        .send({ content: 123 })
        .expect(400);
      expect(res.body.error).toContain("required");
    });

    it("should handle whitespace-only content", async () => {
      const res = await request(app)
        .post("/messages")
        .send({ content: "   " })
        .expect(400);
      expect(res.body.error).toContain("required");
    });

    it("should handle null content", async () => {
      const res = await request(app)
        .post("/messages")
        .send({ content: null })
        .expect(400);
      expect(res.body.error).toContain("required");
    });

    it("should handle undefined content", async () => {
      const res = await request(app).post("/messages").send({}).expect(400);
      expect(res.body.error).toContain("required");
    });

    it("should handle string page parameter", async () => {
      const res = await request(app).get("/messages?page=abc").expect(200);
      expect(res.body.meta.page).toBe(1);
    });

    it("should handle negative page parameter", async () => {
      const res = await request(app).get("/messages?page=-1").expect(200);
      expect(res.body.meta).toBeDefined();
    });

    it("should handle getAllMessages with error", async () => {
      jest
        .spyOn(prisma.message, "findMany")
        .mockRejectedValueOnce(new Error("DB Error"));

      const res = await request(app).get("/messages").expect(500);
      expect(res.body.success).toBe(false);
    });

    it("should return 403 when deleting another user's message", async () => {
      // إنشاء رسالة للمستخدم الآخر
      const message = await prisma.message.create({
        data: {
          content: "Other user's message",
          user_id: otherUser.id,
        },
      });

      const res = await request(app)
        .delete(`/messages/${message.id}`)
        .expect(403);

      expect(res.body.error).toContain("delete your own messages");
    });
  });

  // ------------------------------------------------------------------------
  describe("Middleware Branches", () => {
    it("should handle messagePolicy when message not found", async () => {
      const { canDeleteMessage } = require("../middlewares/messagePolicy");

      const mockReq = {
        params: { id: "non-existent-id" },
        user: { id: "user-id" },
      } as any;

      const mockRes = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      } as any;

      const mockNext = jest.fn();

      await canDeleteMessage(mockReq, mockRes, mockNext);
      expect(mockRes.status).toHaveBeenCalledWith(404);
    });

    it("should return 404 for non-existent message even if user is null", async () => {
      const { canDeleteMessage } = require("../middlewares/messagePolicy");

      const mockReq = {
        params: { id: "non-existent-id" },
        user: null,
      } as any;

      const mockRes = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      } as any;

      const mockNext = jest.fn();

      await canDeleteMessage(mockReq, mockRes, mockNext);
      expect(mockRes.status).toHaveBeenCalledWith(404);
    });
  });

  // ------------------------------------------------------------------------
  describe("Auth Routes Branches", () => {
    it("should handle getCurrentUser", async () => {
      const res = await request(app).get("/auth/me");
      expect(res.body).toBeDefined();
    });

    it("should handle logout successfully", async () => {
      const res = await request(app).post("/auth/logout").expect(200);
      expect(res.body.message).toBe("Logged out successfully");
    });
  });

  // ------------------------------------------------------------------------
  describe("Service Error Handling", () => {
    it("should handle createMessage with invalid userId", async () => {
      await expect(createMessage("Test", "invalid-user-id")).rejects.toThrow();
    });

    it("should handle deleteMessage with invalid messageId", async () => {
      const { deleteMessage } = require("../services/message.service");
      await expect(deleteMessage("invalid-id")).rejects.toThrow();
    });
  });
});
