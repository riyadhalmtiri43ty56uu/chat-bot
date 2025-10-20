import { baseRouter } from "../routes";
import { describe, it, expect } from "@jest/globals";

describe("routes", () => {
  it("should export baseRouter", () => {
    expect(baseRouter).toBeDefined();
    expect(typeof baseRouter).toBe("function");
  });
});
