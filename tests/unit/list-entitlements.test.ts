import { describe, it, expect } from "vitest";
import { handleListEntitlements } from "../../src/tools/list-entitlements.js";

function parseResult(result: Awaited<ReturnType<typeof handleListEntitlements>>) {
  return JSON.parse(result.content[0].text);
}

describe("handleListEntitlements", () => {
  it("returns all 188 entitlements with no filters", async () => {
    const data = parseResult(await handleListEntitlements({}));
    expect(data.count).toBe(188);
    expect(data.entitlements.length).toBe(188);
  });

  // ── Category filter ──

  it("filters by category: standalone", async () => {
    const data = parseResult(
      await handleListEntitlements({ category: "standalone" }),
    );
    expect(data.count).toBe(4);
    for (const e of data.entitlements) {
      expect(e.category).toBe("standalone");
    }
  });

  it("filters by category: portal-ios", async () => {
    const data = parseResult(
      await handleListEntitlements({ category: "portal-ios" }),
    );
    expect(data.count).toBe(55);
    for (const e of data.entitlements) {
      expect(e.category).toBe("portal-ios");
    }
  });

  it("filters by category: portal-watchos", async () => {
    const data = parseResult(
      await handleListEntitlements({ category: "portal-watchos" }),
    );
    expect(data.count).toBe(28);
  });

  it("filters by category: portal-macos", async () => {
    const data = parseResult(
      await handleListEntitlements({ category: "portal-macos" }),
    );
    expect(data.count).toBe(47);
  });

  it("filters by category: portal-tvos", async () => {
    const data = parseResult(
      await handleListEntitlements({ category: "portal-tvos" }),
    );
    expect(data.count).toBe(24);
    for (const e of data.entitlements) {
      expect(e.category).toBe("portal-tvos");
    }
  });

  it("filters by category: portal-visionos", async () => {
    const data = parseResult(
      await handleListEntitlements({ category: "portal-visionos" }),
    );
    expect(data.count).toBe(30);
    for (const e of data.entitlements) {
      expect(e.category).toBe("portal-visionos");
    }
  });

  it("returns all when category is 'all'", async () => {
    const data = parseResult(
      await handleListEntitlements({ category: "all" }),
    );
    expect(data.count).toBe(188);
  });

  // ── Platform filter ──

  it("filters by platform: iOS (case-insensitive)", async () => {
    const data = parseResult(
      await handleListEntitlements({ platform: "ios" }),
    );
    expect(data.count).toBeGreaterThan(0);
    for (const e of data.entitlements) {
      expect(
        e.platforms.some((p: string) => p.toLowerCase() === "ios"),
      ).toBe(true);
    }
  });

  it("filters by platform: macOS", async () => {
    const data = parseResult(
      await handleListEntitlements({ platform: "macOS" }),
    );
    expect(data.count).toBeGreaterThan(0);
    for (const e of data.entitlements) {
      expect(
        e.platforms.some((p: string) => p.toLowerCase() === "macos"),
      ).toBe(true);
    }
  });

  it("filters by platform: watchOS", async () => {
    const data = parseResult(
      await handleListEntitlements({ platform: "watchOS" }),
    );
    expect(data.count).toBeGreaterThan(0);
    for (const e of data.entitlements) {
      expect(
        e.platforms.some((p: string) => p.toLowerCase() === "watchos"),
      ).toBe(true);
    }
  });

  it("filters by platform: tvOS", async () => {
    const data = parseResult(
      await handleListEntitlements({ platform: "tvOS" }),
    );
    expect(data.count).toBeGreaterThan(0);
    for (const e of data.entitlements) {
      expect(
        e.platforms.some((p: string) => p.toLowerCase() === "tvos"),
      ).toBe(true);
    }
  });

  it("filters by platform: visionOS", async () => {
    const data = parseResult(
      await handleListEntitlements({ platform: "visionOS" }),
    );
    expect(data.count).toBeGreaterThan(0);
    for (const e of data.entitlements) {
      expect(
        e.platforms.some((p: string) => p.toLowerCase() === "visionos"),
      ).toBe(true);
    }
  });

  // ── Search ──

  it("searches across name", async () => {
    const data = parseResult(
      await handleListEntitlements({ search: "DriverKit" }),
    );
    expect(data.count).toBeGreaterThan(0);
    for (const e of data.entitlements) {
      const text = `${e.name} ${e.description} ${e.entitlementKey} ${e.id}`.toLowerCase();
      expect(text).toContain("driverkit".toLowerCase());
    }
  });

  it("searches across entitlementKey", async () => {
    const data = parseResult(
      await handleListEntitlements({ search: "healthkit" }),
    );
    expect(data.count).toBeGreaterThan(0);
  });

  it("searches across id", async () => {
    const data = parseResult(
      await handleListEntitlements({ search: "ios-apple-pay" }),
    );
    expect(data.count).toBe(1);
    expect(data.entitlements[0].id).toBe("ios-apple-pay");
  });

  it("search is case-insensitive", async () => {
    const lower = parseResult(
      await handleListEntitlements({ search: "multicast" }),
    );
    const upper = parseResult(
      await handleListEntitlements({ search: "MULTICAST" }),
    );
    expect(lower.count).toBe(upper.count);
    expect(lower.count).toBeGreaterThan(0);
  });

  // ── Combined filters (AND logic) ──

  it("combines category + platform filters", async () => {
    const data = parseResult(
      await handleListEntitlements({
        category: "standalone",
        platform: "macOS",
      }),
    );
    expect(data.count).toBeGreaterThan(0);
    for (const e of data.entitlements) {
      expect(e.category).toBe("standalone");
      expect(
        e.platforms.some((p: string) => p.toLowerCase() === "macos"),
      ).toBe(true);
    }
  });

  it("combines category + search filters", async () => {
    const data = parseResult(
      await handleListEntitlements({
        category: "portal-macos",
        search: "DriverKit",
      }),
    );
    expect(data.count).toBeGreaterThan(0);
    for (const e of data.entitlements) {
      expect(e.category).toBe("portal-macos");
    }
  });

  it("combines all three filters", async () => {
    const data = parseResult(
      await handleListEntitlements({
        category: "standalone",
        platform: "iOS",
        search: "family",
      }),
    );
    expect(data.count).toBeGreaterThan(0);
    for (const e of data.entitlements) {
      expect(e.category).toBe("standalone");
      expect(
        e.platforms.some((p: string) => p.toLowerCase() === "ios"),
      ).toBe(true);
    }
  });

  // ── Empty results ──

  it("returns empty when no results match", async () => {
    const data = parseResult(
      await handleListEntitlements({ search: "nonexistent-xyz-12345" }),
    );
    expect(data.count).toBe(0);
    expect(data.entitlements).toEqual([]);
  });

  // ── Output format ──

  it("includes requiredFields in output", async () => {
    const data = parseResult(
      await handleListEntitlements({ search: "family-controls" }),
    );
    expect(data.count).toBeGreaterThan(0);
    const entry = data.entitlements[0];
    expect(entry.requiredFields).toBeDefined();
    expect(entry.requiredFields.length).toBeGreaterThan(0);
    for (const rf of entry.requiredFields) {
      expect(rf.key).toBeTruthy();
      expect(rf.description).toBeTruthy();
    }
  });

  it("output entries have expected shape", async () => {
    const data = parseResult(await handleListEntitlements({}));
    const entry = data.entitlements[0];
    expect(entry).toHaveProperty("id");
    expect(entry).toHaveProperty("name");
    expect(entry).toHaveProperty("description");
    expect(entry).toHaveProperty("entitlementKey");
    expect(entry).toHaveProperty("category");
    expect(entry).toHaveProperty("platforms");
    expect(entry).toHaveProperty("url");
    expect(entry).toHaveProperty("requiredFields");
  });
});
