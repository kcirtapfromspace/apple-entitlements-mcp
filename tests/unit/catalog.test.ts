import { describe, it, expect } from "vitest";
import { standaloneForms } from "../../src/catalog/standalone-forms.js";
import { capabilityRequests } from "../../src/catalog/capability-requests.js";
import { EntitlementDef, FieldDef } from "../../src/catalog/types.js";

const allEntitlements: EntitlementDef[] = [
  ...standaloneForms,
  ...capabilityRequests,
];

describe("Catalog integrity", () => {
  // ── Counts ──

  it("has the expected total number of entitlements", () => {
    expect(allEntitlements.length).toBe(188);
  });

  it("has 4 standalone forms", () => {
    expect(standaloneForms.length).toBe(4);
  });

  it("has 55 portal-ios capabilities", () => {
    const count = capabilityRequests.filter(
      (e) => e.category === "portal-ios",
    ).length;
    expect(count).toBe(55);
  });

  it("has 28 portal-watchos capabilities", () => {
    const count = capabilityRequests.filter(
      (e) => e.category === "portal-watchos",
    ).length;
    expect(count).toBe(28);
  });

  it("has 47 portal-macos capabilities", () => {
    const count = capabilityRequests.filter(
      (e) => e.category === "portal-macos",
    ).length;
    expect(count).toBe(47);
  });

  it("has 24 portal-tvos capabilities", () => {
    const count = capabilityRequests.filter(
      (e) => e.category === "portal-tvos",
    ).length;
    expect(count).toBe(24);
  });

  it("has 30 portal-visionos capabilities", () => {
    const count = capabilityRequests.filter(
      (e) => e.category === "portal-visionos",
    ).length;
    expect(count).toBe(30);
  });

  // ── No duplicates ──

  it("has no duplicate IDs across the entire catalog", () => {
    const ids = allEntitlements.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("has no duplicate entitlement keys within the same category", () => {
    const byCategory = new Map<string, string[]>();
    for (const e of allEntitlements) {
      const keys = byCategory.get(e.category) ?? [];
      keys.push(e.entitlementKey);
      byCategory.set(e.category, keys);
    }
    for (const [category, keys] of byCategory) {
      const dupes = keys.filter((k, i) => keys.indexOf(k) !== i);
      expect(dupes, `Duplicate keys in ${category}: ${dupes}`).toEqual([]);
    }
  });

  // ── Per-entry validation (auto-covers new additions) ──

  describe.each(allEntitlements)("$id", (entitlement) => {
    it("has required top-level fields", () => {
      expect(entitlement.id).toBeTruthy();
      expect(entitlement.name).toBeTruthy();
      expect(entitlement.description).toBeTruthy();
      expect(entitlement.entitlementKey).toBeTruthy();
      expect(entitlement.category).toBeTruthy();
      expect(entitlement.platforms).toBeDefined();
      expect(entitlement.fields).toBeDefined();
    });

    it("has a valid category", () => {
      expect([
        "standalone",
        "portal-ios",
        "portal-watchos",
        "portal-macos",
        "portal-tvos",
        "portal-visionos",
      ]).toContain(entitlement.category);
    });

    it("has valid platforms", () => {
      const validPlatforms = [
        "iOS",
        "macOS",
        "tvOS",
        "watchOS",
        "iPadOS",
        "visionOS",
      ];
      expect(entitlement.platforms.length).toBeGreaterThan(0);
      for (const p of entitlement.platforms) {
        expect(validPlatforms, `Invalid platform: ${p}`).toContain(p);
      }
    });

    it("standalone entries have a URL, portal entries have null", () => {
      if (entitlement.category === "standalone") {
        expect(entitlement.url).toBeTruthy();
        expect(entitlement.url).toMatch(/^https:\/\//);
      } else {
        expect(entitlement.url).toBeNull();
      }
    });

    it("has at least one required field (excluding readOnly)", () => {
      const requiredFields = entitlement.fields.filter(
        (f) => f.required && !f.readOnly,
      );
      expect(requiredFields.length).toBeGreaterThan(0);
    });

    it("has valid field structure", () => {
      const validTypes = ["text", "textarea", "select", "checkbox", "radio"];
      for (const field of entitlement.fields) {
        expect(field.key, "field missing key").toBeTruthy();
        expect(field.label, `field ${field.key} missing label`).toBeTruthy();
        expect(validTypes, `field ${field.key} has invalid type: ${field.type}`)
          .toContain(field.type);
        expect(typeof field.required).toBe("boolean");
        expect(field.description, `field ${field.key} missing description`)
          .toBeTruthy();
      }
    });

    it("select/radio fields have options[]", () => {
      for (const field of entitlement.fields) {
        if (field.type === "select" || field.type === "radio") {
          expect(
            field.options,
            `${field.key} is ${field.type} but has no options`,
          ).toBeDefined();
          expect(field.options!.length).toBeGreaterThan(0);
        }
      }
    });

    it("has no duplicate field keys", () => {
      const keys = entitlement.fields.map((f) => f.key);
      expect(new Set(keys).size).toBe(keys.length);
    });

    it("readOnly fields are not required", () => {
      for (const field of entitlement.fields) {
        if (field.readOnly) {
          expect(
            field.required,
            `readOnly field ${field.key} should not be required`,
          ).toBe(false);
        }
      }
    });

    it("dependsOn references a valid fieldKey within the same form", () => {
      const fieldKeys = new Set(entitlement.fields.map((f) => f.key));
      for (const field of entitlement.fields) {
        if (field.dependsOn) {
          expect(
            fieldKeys.has(field.dependsOn.fieldKey),
            `${field.key} dependsOn "${field.dependsOn.fieldKey}" which is not in form "${entitlement.id}"`,
          ).toBe(true);
        }
      }
    });

    if (entitlement.category === "standalone") {
      it("standalone fields have formName", () => {
        for (const field of entitlement.fields) {
          expect(
            field.formName,
            `standalone field ${field.key} in ${entitlement.id} should have formName`,
          ).toBeTruthy();
        }
      });
    }
  });
});
