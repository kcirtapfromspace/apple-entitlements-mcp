#!/usr/bin/env npx tsx
/**
 * Integration test: dry-run all standalone entitlement forms.
 *
 * Uses the same persistent browser profile as the MCP server
 * (requires prior Apple Developer login via check_apple_auth).
 *
 * Usage:  npx tsx tests/integration/dry-run-all-forms.ts
 */

import { chromium } from "playwright";
import { join } from "path";
import { homedir } from "os";
import { standaloneForms } from "../../src/catalog/standalone-forms.js";
import { fillForm } from "../../src/fill.js";
import { SAMPLE_VALUES } from "../helpers/fixtures.js";

const PROFILE_DIR = join(
  homedir(),
  ".apple-entitlements-mcp",
  "browser-profile",
);

interface FormResult {
  id: string;
  name: string;
  status: "passed" | "failed" | "login_redirect" | "error";
  filledFields?: string[];
  failedFields?: string[];
  error?: string;
  diagnostics?: string;
}

async function main() {
  console.log("=== Dry-Run All Standalone Forms ===\n");
  console.log(`Forms to test: ${standaloneForms.length}`);
  console.log(`Browser profile: ${PROFILE_DIR}\n`);

  const context = await chromium.launchPersistentContext(PROFILE_DIR, {
    headless: false,
    viewport: { width: 1280, height: 900 },
    userAgent:
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  });

  const page = context.pages()[0] ?? (await context.newPage());
  const results: FormResult[] = [];
  let authWaited = false;

  for (const form of standaloneForms) {
    const prefix = `[${results.length + 1}/${standaloneForms.length}] ${form.id}`;
    process.stdout.write(`${prefix} ... `);

    try {
      await page.goto(form.url!, {
        waitUntil: "domcontentloaded",
        timeout: 15000,
      });
      await page.waitForTimeout(2000);

      // Check for login redirect — wait for manual sign-in on first occurrence
      let url = page.url();
      if (
        url.includes("idmsa.apple.com") ||
        url.includes("appleid.apple.com")
      ) {
        if (!authWaited) {
          console.log(
            "LOGIN REDIRECT — please sign in in the browser window.",
          );
          console.log(
            "  (Contact forms use separate auth from /account.)",
          );
          console.log("  Waiting up to 120s for sign-in...");

          let signedIn = false;
          for (let i = 0; i < 60; i++) {
            await page.waitForTimeout(2000);
            url = page.url();
            if (
              !url.includes("idmsa.apple.com") &&
              !url.includes("appleid.apple.com")
            ) {
              signedIn = true;
              break;
            }
            if (i % 5 === 4) {
              console.log(`    Still waiting... (${(i + 1) * 2}s)`);
            }
          }

          authWaited = true;

          if (!signedIn) {
            console.log("  Timeout — aborting remaining tests.");
            results.push({
              id: form.id,
              name: form.name,
              status: "login_redirect",
              error: `Timeout waiting for sign-in. URL: ${url}`,
            });
            break;
          }

          console.log("  Signed in! Continuing...");
          // After signing in, the browser should be on the form page now.
          // If it navigated away from the form URL, re-navigate.
          url = page.url();
          if (!url.includes(form.url!.replace("https://developer.apple.com", ""))) {
            await page.goto(form.url!, {
              waitUntil: "domcontentloaded",
              timeout: 15000,
            });
            await page.waitForTimeout(2000);
          }
        } else {
          // Already waited once and still getting redirected — abort
          console.log("LOGIN REDIRECT — aborting remaining tests");
          results.push({
            id: form.id,
            name: form.name,
            status: "login_redirect",
            error: `Redirected to: ${url}`,
          });
          break;
        }
      }

      // Build values from SAMPLE_VALUES
      const values: Record<string, string> = {};
      for (const field of form.fields) {
        if (SAMPLE_VALUES[field.key] !== undefined) {
          values[field.key] = SAMPLE_VALUES[field.key];
        }
      }

      const result = await fillForm(page, form.fields, values);

      if (result.success) {
        console.log(
          `PASSED (${result.filledFields.length} fields filled)`,
        );
        results.push({
          id: form.id,
          name: form.name,
          status: "passed",
          filledFields: result.filledFields,
        });
      } else {
        console.log(`FAILED (${result.failedFields.length} fields failed)`);

        // Capture diagnostics
        let diagnostics: string | undefined;
        try {
          diagnostics = await page.locator("body").ariaSnapshot();
          diagnostics = diagnostics.slice(0, 3000);
        } catch {
          diagnostics = "Unable to capture snapshot";
        }

        results.push({
          id: form.id,
          name: form.name,
          status: "failed",
          filledFields: result.filledFields,
          failedFields: result.failedFields,
          diagnostics,
        });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.log(`ERROR: ${msg}`);
      results.push({
        id: form.id,
        name: form.name,
        status: "error",
        error: msg,
      });
    }
  }

  await context.close();

  // ── Summary ──
  console.log("\n=== Summary ===\n");

  const passed = results.filter((r) => r.status === "passed").length;
  const failed = results.filter((r) => r.status === "failed").length;
  const login = results.filter((r) => r.status === "login_redirect").length;
  const errors = results.filter((r) => r.status === "error").length;

  console.log(
    `  Passed: ${passed}  |  Failed: ${failed}  |  Login: ${login}  |  Errors: ${errors}`,
  );
  console.log("");

  // Table
  const colId = 30;
  const colStatus = 18;
  const colDetail = 50;
  console.log(
    "ID".padEnd(colId) +
      "STATUS".padEnd(colStatus) +
      "DETAIL".padEnd(colDetail),
  );
  console.log("-".repeat(colId + colStatus + colDetail));

  for (const r of results) {
    let detail = "";
    if (r.status === "passed") {
      detail = `${r.filledFields!.length} fields filled`;
    } else if (r.status === "failed") {
      detail = `failed: ${r.failedFields!.join(", ")}`;
    } else if (r.status === "login_redirect") {
      detail = "Redirected to Apple sign-in";
    } else {
      detail = r.error ?? "Unknown error";
    }

    console.log(
      r.id.padEnd(colId) +
        r.status.toUpperCase().padEnd(colStatus) +
        detail.slice(0, colDetail),
    );
  }

  // Detailed diagnostics for failures
  const failures = results.filter(
    (r) => r.status === "failed" || r.status === "error",
  );
  if (failures.length > 0) {
    console.log("\n=== Failure Details ===\n");
    for (const f of failures) {
      console.log(`--- ${f.id} (${f.name}) ---`);
      if (f.failedFields) {
        console.log(`  Failed fields: ${f.failedFields.join(", ")}`);
      }
      if (f.error) {
        console.log(`  Error: ${f.error}`);
      }
      if (f.diagnostics) {
        console.log(`  Diagnostics:\n${f.diagnostics}\n`);
      }
    }
  }

  // Exit code
  const exitCode = failed > 0 || errors > 0 || login > 0 ? 1 : 0;
  process.exit(exitCode);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
