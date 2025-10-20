import { Request, Response } from "express";
import { getCurrentUser, logout } from "../controllers/auth.controller";
import { describe, it, expect, beforeEach, jest } from "@jest/globals";

describe("auth.controller", () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;

  beforeEach(() => {
    mockRequest = {};
    mockResponse = {
      status: jest.fn().mockReturnThis() as any,
      json: jest.fn().mockReturnValue({}) as any,
    };
  });

  describe("getCurrentUser", () => {
    it("should return user data if authenticated", () => {
      mockRequest.user = {
        id: "123",
        name: "Test User",
        email: "test@example.com",
        googleId: "test-google-id",
      } as any;

      getCurrentUser(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.json).toHaveBeenCalledWith({
        id: "123",
        name: "Test User",
        email: "test@example.com",
        googleId: "test-google-id",
      });
    });

    it("should return 401 if not authenticated", () => {
      getCurrentUser(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: "Unauthorized",
      });
    });
  });

  describe("logout", () => {
    it("should logout successfully", () => {
      mockRequest.logOut = jest.fn((callback: any) => callback()) as any;

      logout(mockRequest as Request, mockResponse as Response);

      expect(mockRequest.logOut).toHaveBeenCalled();
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: "Logged out successfully",
      });
    });
  });
});
