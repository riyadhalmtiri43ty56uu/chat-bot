import { setIO, getIO } from "../utils/socket";
import { describe, it, expect, jest } from "@jest/globals";

describe("socket utils", () => {
  it("should throw error if IO not initialized", () => {
    // أعد تعيين io إلى undefined
    (global as any).__io = undefined;

    expect(() => getIO()).toThrow("Socket.IO not initialized!");
  });

  it("should set and get IO instance", () => {
    const mockIO = { emit: jest.fn() } as any;

    setIO(mockIO);
    const result = getIO();

    expect(result).toBe(mockIO);
  });
});
