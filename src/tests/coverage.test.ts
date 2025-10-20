import request from "supertest";
import app from "../../server";
import { describe, it, expect, beforeEach, jest } from "@jest/globals";
import { prisma } from "../utils/prismaClient";

describe("Additional Coverage Tests", () => {
  describe("Message Controller Error Cases", () => {
    it("should handle service errors gracefully", async () => {
      // محاكاة خطأ في قاعدة البيانات
      jest
        .spyOn(prisma.message, "create")
        .mockRejectedValueOnce(new Error("Database error"));

      const res = await request(app)
        .post("/messages")
        .send({ content: "Test" })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it("should handle empty query params in GET messages", async () => {
      const res = await request(app).get("/messages").expect(200);

      expect(res.body.meta).toBeDefined();
      expect(res.body.data).toBeDefined();
    });
  });

  describe("Auth Middleware Edge Cases", () => {
    it("should handle missing user in non-test environment", () => {
      // تحقق من السطور 20-23 في auth.middleware.ts
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = "production";

      const { requireAuth } = require("../middlewares/auth.middleware");
      const mockReq = {} as any;
      const mockRes = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      } as any;
      const mockNext = jest.fn();

      requireAuth(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockNext).not.toHaveBeenCalled();

      process.env.NODE_ENV = originalEnv;
    });
  });

  describe("Message Policy Edge Cases", () => {
    it("should return 404 if message not found", async () => {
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
      expect(mockRes.json).toHaveBeenCalledWith({ error: "Message not found" });
    });
  });

  describe("Auth Routes Coverage", () => {
    it("should handle logout route", async () => {
      const res = await request(app).post("/auth/logout").expect(200);

      expect(res.body.message).toBe("Logged out successfully");
    });

    it("should handle login failed route", async () => {
      const res = await request(app).get("/auth/login/failed").expect(401);

      expect(res.body.error).toBe("Login failed");
    });
  });
});
