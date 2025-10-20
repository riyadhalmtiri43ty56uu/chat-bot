import { createUser } from "../services/user.service";
import { prisma } from "../utils/prismaClient";
import {
  beforeAll,
  describe,
  it,
  expect,
  beforeEach,
  jest,
} from "@jest/globals";

describe("user.service", () => {
  beforeEach(async () => {
    await prisma.user.deleteMany({});
  });

  it("should create a user successfully", async () => {
    const userData = {
      name: "New User",
      email: `new-${Date.now()}@test.com`,
      googleId: `google-${Date.now()}`,
      phone: "123456789",
    };

    const user = await createUser(userData);

    expect(user.name).toBe(userData.name);
    expect(user.email).toBe(userData.email);
    expect(user.googleId).toBe(userData.googleId);
  });
});
