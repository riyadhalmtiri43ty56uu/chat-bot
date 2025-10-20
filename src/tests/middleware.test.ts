import { Request, Response } from "express";
import { requireAuth } from "../middlewares/auth.middleware";
import { canDeleteMessage } from "../middlewares/messagePolicy";
import { prisma } from "../utils/prismaClient";
import {
  describe,
  it,
  expect,
  beforeEach,
  jest,
  afterEach,
  beforeAll,
} from "@jest/globals";

describe("Middleware", () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let nextFunction: jest.Mock;

  beforeEach(() => {
    mockRequest = {};
    mockResponse = {
      status: jest.fn().mockReturnThis() as any,
      json: jest.fn().mockReturnValue({}) as any,
    };
    nextFunction = jest.fn() as any;
  });

  describe("requireAuth", () => {
    it("should call next in test environment", () => {
      requireAuth(
        mockRequest as Request,
        mockResponse as Response,
        nextFunction as any
      );

      expect(nextFunction).toHaveBeenCalled();
      expect(mockRequest.user).toBeDefined();
    });

    it("should add default user in test environment", () => {
      requireAuth(
        mockRequest as Request,
        mockResponse as Response,
        nextFunction as any
      );

      expect(mockRequest.user).toEqual({
        id: "test-user-id",
        name: "Test User",
        email: "test@example.com",
        googleId: "test-google-id",
      });
    });
  });

  describe("canDeleteMessage", () => {
    let testUser: any;

    beforeAll(async () => {
      // تنظيف أولي
      await prisma.message.deleteMany({});
      await prisma.user.deleteMany({});
    });

    beforeEach(async () => {
      // أنشئ مستخدم جديد لكل اختبار
      testUser = await prisma.user.create({
        data: {
          name: "Owner",
          email: `owner-${Date.now()}@test.com`,
          googleId: `owner-${Date.now()}`,
          phone: "",
        },
      });
    });

    afterEach(async () => {
      // نظف بعد كل اختبار
      await prisma.message.deleteMany({});
      await prisma.user.deleteMany({});
    });

    it("should call next if user owns the message", async () => {
      const message = await prisma.message.create({
        data: {
          content: "Owned message",
          user_id: testUser.id,
        },
      });

      mockRequest.params = { id: message.id };
      mockRequest.user = testUser as any;

      await canDeleteMessage(
        mockRequest as Request,
        mockResponse as Response,
        nextFunction as any
      );

      expect(nextFunction).toHaveBeenCalled();
    });

    it("should return 403 if user does not own the message", async () => {
      const otherUser = await prisma.user.create({
        data: {
          name: "Other",
          email: `other-${Date.now() + 1}@test.com`,
          googleId: `other-${Date.now() + 1}`,
          phone: "",
        },
      });

      const message = await prisma.message.create({
        data: {
          content: "Owned message",
          user_id: testUser.id,
        },
      });

      mockRequest.params = { id: message.id };
      mockRequest.user = otherUser as any;

      await canDeleteMessage(
        mockRequest as Request,
        mockResponse as Response,
        nextFunction as any
      );

      expect(mockResponse.status).toHaveBeenCalledWith(403);
    });
  });
});
