import { z } from "zod";
import { getPage } from "../browser.js";
import { fillForm } from "../fill.js";
import { standaloneForms } from "../catalog/standalone-forms.js";

export const submitRequestSchema = z.object({
  entitlementId: z
    .string()
    .describe("ID of the standalone entitlement (from list_entitlements)"),
  values: z
    .record(z.string())
    .describe("Field values keyed by field key (e.g. { appName: 'MyApp', teamId: 'ABC123' })"),
  dryRun: z
    .boolean()
    .optional()
    .default(true)
    .describe("If true, fills the form but does NOT submit (default: true)"),
});

type SubmitInput = z.infer<typeof submitRequestSchema>;

export async function handleSubmitRequest(input: SubmitInput) {
  const entitlement = standaloneForms.find((e) => e.id === input.entitlementId);
  if (!entitlement) {
    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify({
            success: false,
            error: `Unknown standalone entitlement: "${input.entitlementId}". Use list_entitlements with category "standalone" to see available options.`,
          }),
        },
      ],
    };
  }

  if (!entitlement.url) {
    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify({
            success: false,
            error: `Entitlement "${entitlement.name}" is portal-managed, not a standalone form. Use submit_capability_request instead.`,
          }),
        },
      ],
    };
  }

  const page = await getPage();

  try {
    await page.goto(entitlement.url, {
      waitUntil: "domcontentloaded",
      timeout: 15000,
    });
    await page.waitForTimeout(2000);

    // Check if redirected to login
    const url = page.url();
    if (url.includes("idmsa.apple.com") || url.includes("appleid.apple.com")) {
      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify({
              success: false,
              error: "Redirected to Apple sign-in. Please call check_apple_auth first to authenticate.",
            }),
          },
        ],
      };
    }

    const result = await fillForm(page, entitlement.fields, input.values);

    if (!result.success) {
      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify({
              success: false,
              error: "Some fields could not be filled",
              filledFields: result.filledFields,
              failedFields: result.failedFields,
              skippedReadOnly: result.skippedReadOnly,
              skippedDependency: result.skippedDependency,
              diagnostics: result.diagnostics,
            }, null, 2),
          },
        ],
      };
    }

    if (!input.dryRun) {
      // Find and click submit button
      const submitButton = page
        .getByRole("button", { name: /submit|send|request/i })
        .first();
      const submitVisible = await submitButton.isVisible().catch(() => false);

      if (!submitVisible) {
        // Fallback: look for input[type="submit"]
        const fallbackSubmit = page.locator(
          'input[type="submit"], button[type="submit"]'
        ).first();
        const fallbackVisible = await fallbackSubmit.isVisible().catch(() => false);

        if (fallbackVisible) {
          await fallbackSubmit.click();
        } else {
          return {
            content: [
              {
                type: "text" as const,
                text: JSON.stringify({
                  success: false,
                  error: "Form filled but submit button not found. Form is ready for manual submission.",
                  filledFields: result.filledFields,
                  skippedReadOnly: result.skippedReadOnly,
                  skippedDependency: result.skippedDependency,
                }, null, 2),
              },
            ],
          };
        }
      } else {
        await submitButton.click();
      }

      await page.waitForTimeout(3000);

      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify({
              success: true,
              action: "submitted",
              entitlement: entitlement.name,
              filledFields: result.filledFields,
              skippedReadOnly: result.skippedReadOnly,
              skippedDependency: result.skippedDependency,
              currentUrl: page.url(),
            }, null, 2),
          },
        ],
      };
    }

    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify({
            success: true,
            action: "dry_run",
            entitlement: entitlement.name,
            filledFields: result.filledFields,
            skippedReadOnly: result.skippedReadOnly,
            skippedDependency: result.skippedDependency,
            message: "Form filled but NOT submitted (dryRun mode). Review the browser window and call again with dryRun: false to submit.",
          }, null, 2),
        },
      ],
    };
  } catch (error) {
    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify({
            success: false,
            error: `Navigation/fill error: ${error instanceof Error ? error.message : String(error)}`,
          }),
        },
      ],
    };
  }
}
