import { z } from "zod";
import { standaloneForms } from "../catalog/standalone-forms.js";
import { capabilityRequests } from "../catalog/capability-requests.js";
import { EntitlementDef } from "../catalog/types.js";

export const listEntitlementsSchema = z.object({
  search: z
    .string()
    .optional()
    .describe("Filter by name, description, or entitlement key (case-insensitive)"),
  category: z
    .enum(["standalone", "portal-ios", "portal-watchos", "portal-macos", "portal-tvos", "portal-visionos", "all"])
    .optional()
    .default("all")
    .describe("Filter by category"),
  platform: z
    .string()
    .optional()
    .describe("Filter by platform (iOS, macOS, watchOS, tvOS, visionOS, iPadOS)"),
});

type ListInput = z.infer<typeof listEntitlementsSchema>;

const allEntitlements: EntitlementDef[] = [
  ...standaloneForms,
  ...capabilityRequests,
];

export async function handleListEntitlements(input: ListInput) {
  let results = allEntitlements;

  if (input.category && input.category !== "all") {
    results = results.filter((e) => e.category === input.category);
  }

  if (input.platform) {
    const p = input.platform.toLowerCase();
    results = results.filter((e) =>
      e.platforms.some((plat) => plat.toLowerCase() === p)
    );
  }

  if (input.search) {
    const q = input.search.toLowerCase();
    results = results.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.entitlementKey.toLowerCase().includes(q) ||
        e.id.toLowerCase().includes(q)
    );
  }

  const summary = results.map((e) => ({
    id: e.id,
    name: e.name,
    description: e.description,
    entitlementKey: e.entitlementKey,
    category: e.category,
    platforms: e.platforms,
    url: e.url,
    requiredFields: e.fields
      .filter((f) => f.required)
      .map((f) => ({ key: f.key, description: f.description })),
  }));

  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(
          { count: summary.length, entitlements: summary },
          null,
          2
        ),
      },
    ],
  };
}
