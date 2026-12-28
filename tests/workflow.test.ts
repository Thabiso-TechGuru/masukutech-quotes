import { describe, expect, it } from "vitest";
import { allow } from "@/lib/rate-limit";
import { moveError, quoteSchema, rand, requestSchema, splitPayment } from "@/lib/workflow";

const valid = {
  business: "Test Co", contactName: "Thandi", email: "t@example.com", phone: "067 000 0000",
  kind: "one_page", details: "A page that shows our opening hours.",
};

describe("status rules", () => {
  it("allows the normal next step", () => expect(moveError("new", "contacted", null)).toBeNull());
  it("blocks skipping steps", () => expect(moveError("new", "live", 100)).toMatch(/can't go/));
  it("needs an amount before a quote is sent", () => {
    expect(moveError("contacted", "quoted", null)).toMatch(/quote amount/);
    expect(moveError("contacted", "quoted", 50_000)).toBeNull();
  });
  it("keeps live projects final", () => expect(moveError("live", "building", 100)).not.toBeNull());
});

describe("money", () => {
  it("never loses a cent when splitting", () => {
    const { deposit, balance } = splitPayment(99_999);
    expect(deposit + balance).toBe(99_999);
  });
  it("formats rand", () => {
    expect(rand(1_250_000)).toBe("R12 500");
    expect(rand(1_050)).toBe("R10.50");
  });
  it("turns rand into cents and rejects bad amounts", () => {
    expect(quoteSchema.parse("4999.99")).toBe(499_999);
    expect(quoteSchema.safeParse("").success).toBe(false);
    expect(quoteSchema.safeParse("-5").success).toBe(false);
  });
});

describe("request validation", () => {
  it("accepts a complete request", () => expect(requestSchema.safeParse(valid).success).toBe(true));
  it.each([["email", "nope"], ["details", "short"], ["kind", "rocket"], ["business", " "]])("rejects a bad %s", (key, value) =>
    expect(requestSchema.safeParse({ ...valid, [key]: value }).success).toBe(false));
});

it("limits repeat submissions, then lets them through later", () => {
  expect([1, 2, 3].map((t) => allow("ip", 2, 1000, t))).toEqual([true, true, false]);
  expect(allow("ip", 2, 1000, 2000)).toBe(true);
});
