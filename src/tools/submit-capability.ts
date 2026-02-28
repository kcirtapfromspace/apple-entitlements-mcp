import { z } from "zod";
import { getPage } from "../browser.js";
import { fillForm } from "../fill.js";
import { capabilityRequests } from "../catalog/capability-requests.js";

export const submitCapabilitySchema = z.object({
  entitlementId: z
    .string()
    .describe("ID of the portal capability (from list_entitlements)"),
  appId: z
    .string()
    .describe("Bundle ID / App ID to enable the capability on"),
  values: z
    .record(z.string())
    .optional()
    .default({})
    .describe("Additional field values (e.g. { justification: '...' })"),
  dryRun: z
    .boolean()
    .optional()
    .default(true)
    .describe("If true, navigates and fills but does NOT submit (default: true)"),
});

type CapabilityInput = z.infer<typeof submitCapabilitySchema>;

const PORTAL_IDENTIFIERS_URL =
  "https://developer.apple.com/account/resources/identifiers/list";

export async function handleSubmitCapability(input: CapabilityInput) {
  const entitlement = capabilityRequests.find(
    (e) => e.id === input.entitlementId
  );
  if (!entitlement) {
    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify({
            success: false,
            error: `Unknown portal capability: "${input.entitlementId}". Use list_entitlements to see available portal capabilities.`,
          }),
        },
      ],
    };
  }

  const page = await getPage();

  try {
    // Step 1: Navigate to Identifiers list
    await page.goto(PORTAL_IDENTIFIERS_URL, {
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
              error:
                "Redirected to Apple sign-in. Please call check_apple_auth first to authenticate.",
            }),
          },
        ],
      };
    }

    // Step 2: Find and click the App ID
    const appIdLink = page.getByText(input.appId, { exact: false }).first();
    const appIdVisible = await appIdLink.isVisible().catch(() => false);

    if (!appIdVisible) {
      // Try searching if there's a search field
      const searchField = page
        .getByPlaceholder(/search|filter/i)
        .first();
      const searchVisible = await searchField.isVisible().catch(() => false);

      if (searchVisible) {
        await searchField.fill(input.appId);
        await page.waitForTimeout(1500);

        const appIdLinkRetry = page
          .getByText(input.appId, { exact: false })
          .first();
        const retryVisible = await appIdLinkRetry
          .isVisible()
          .catch(() => false);

        if (retryVisible) {
          await appIdLinkRetry.click();
        } else {
          return {
            content: [
              {
                type: "text" as const,
                text: JSON.stringify({
                  success: false,
                  error: `App ID "${input.appId}" not found in the Identifiers list. Make sure the App ID is registered.`,
                }),
              },
            ],
          };
        }
      } else {
        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify({
                success: false,
                error: `App ID "${input.appId}" not found and no search field available. Check the browser window.`,
              }),
            },
          ],
        };
      }
    } else {
      await appIdLink.click();
    }

    await page.waitForTimeout(2000);

    // Step 3: Look for Capability Requests tab or the capability checkbox
    const capTab = page
      .getByRole("tab", { name: /capability|capabilities/i })
      .first();
    const capTabVisible = await capTab.isVisible().catch(() => false);

    if (capTabVisible) {
      await capTab.click();
      await page.waitForTimeout(1500);
    }

    // Step 4: Find the capability by name and enable it
    const capabilityToggle = page
      .getByText(entitlement.name.replace(/ \(.*\)$/, ""), { exact: false })
      .first();
    const toggleVisible = await capabilityToggle.isVisible().catch(() => false);

    if (toggleVisible) {
      await capabilityToggle.click();
      await page.waitForTimeout(1000);
    }

    // Step 5: Fill any additional form fields that appear
    const allValues = { appId: input.appId, ...input.values };
    const result = await fillForm(page, entitlement.fields, allValues);

    if (!input.dryRun) {
      // Look for save/confirm button
      const saveButton = page
        .getByRole("button", { name: /save|confirm|continue|submit/i })
        .first();
      const saveVisible = await saveButton.isVisible().catch(() => false);

      if (saveVisible) {
        await saveButton.click();
        await page.waitForTimeout(3000);

        // Handle confirmation dialog if any
        const confirmButton = page
          .getByRole("button", { name: /confirm|yes|ok/i })
          .first();
        const confirmVisible = await confirmButton
          .isVisible()
          .catch(() => false);
        if (confirmVisible) {
          await confirmButton.click();
          await page.waitForTimeout(2000);
        }
      }

      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify({
              success: true,
              action: "submitted",
              entitlement: entitlement.name,
              appId: input.appId,
              filledFields: result.filledFields,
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
            appId: input.appId,
            filledFields: result.filledFields,
            failedFields: result.failedFields,
            message:
              "Navigated to capability and filled fields (dryRun mode). Review the browser window and call again with dryRun: false to submit.",
            diagnostics: result.diagnostics,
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
            error: `Portal navigation error: ${error instanceof Error ? error.message : String(error)}`,
          }),
        },
      ],
    };
  }
}
