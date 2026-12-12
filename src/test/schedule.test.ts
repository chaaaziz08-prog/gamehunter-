import { describe, it, expect } from "vitest";
import { nextDailyScan } from "@/lib/schedule";

describe("nextDailyScan", () => {
  it("is 06:00 Algiers today when before it", () => {
    expect(nextDailyScan(new Date("2026-12-12T03:00:00Z")).toISOString()).toBe("2026-12-12T05:00:00.000Z");
  });
  it("rolls to tomorrow after 06:00 Algiers", () => {
    expect(nextDailyScan(new Date("2026-12-12T09:00:00Z")).toISOString()).toBe("2026-12-13T05:00:00.000Z");
  });
});
