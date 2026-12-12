import { describe, expect, it } from "vitest";
import { isSafeNewPassword } from "./password";

describe("new bcrypt passwords", () => {
  it("allows 12–72 UTF-8 bytes and rejects longer values", () => {
    expect(isSafeNewPassword("a".repeat(12))).toBe(true);
    expect(isSafeNewPassword("a".repeat(72))).toBe(true);
    expect(isSafeNewPassword("a".repeat(73))).toBe(false);
    expect(isSafeNewPassword("汉".repeat(25))).toBe(false);
  });
});
