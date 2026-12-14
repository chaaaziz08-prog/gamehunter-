import { describe, expect, it } from "vitest";
import { isClaimEligible, isExpiringSoon } from "@/lib/scan-rules";

describe("claim eligibility", () => {
  it("accepts a verified temporary free-to-keep offer", () => {
    expect(isClaimEligible({ verification_status: "verified", offer_type: "temporary_free_to_keep" })).toBe(true);
  });

  it("rejects a third-party report even when it is called free to keep", () => {
    expect(isClaimEligible({ verification_status: "source_reported", offer_type: "temporary_free_to_keep" })).toBe(false);
  });

  it("rejects a verified free-to-play game", () => {
    expect(isClaimEligible({ verification_status: "verified", offer_type: "free_to_play" })).toBe(false);
  });
});

describe("expiring offer notifications", () => {
  const now = new Date("2026-12-14T12:00:00.000Z");

  it("includes a verified offer ending in 23 hours", () => {
    expect(isExpiringSoon("2026-12-15T11:00:00.000Z", now)).toBe(true);
  });

  it("excludes an offer ending in 25 hours", () => {
    expect(isExpiringSoon("2026-12-15T13:00:00.000Z", now)).toBe(false);
  });

  it("excludes an offer that has already ended", () => {
    expect(isExpiringSoon("2026-12-14T11:59:59.000Z", now)).toBe(false);
  });
});
