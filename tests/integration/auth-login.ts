#!/usr/bin/env npx tsx
/**
 * Opens the persistent browser to Apple Developer sign-in.
 * Waits up to 2 minutes for you to complete login + 2FA.
 */

import { chromium } from "playwright";
import { join } from "path";
import { homedir } from "os";

const PROFILE_DIR = join(homedir(), ".apple-entitlements-mcp", "browser-profile");

async function main() {
  console.log("Opening browser for Apple Developer sign-in...");
  console.log(`Profile: ${PROFILE_DIR}\n`);

  const ctx = await chromium.launchPersistentContext(PROFILE_DIR, {
    headless: false,
    viewport: { width: 1280, height: 900 },
    userAgent:
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  });

  const page = ctx.pages()[0] ?? await ctx.newPage();
  await page.goto("https://developer.apple.com/account", {
    waitUntil: "domcontentloaded",
    timeout: 15000,
  });

  console.log("Please sign in with your Apple ID and complete 2FA.");
  console.log("Waiting up to 120 seconds...\n");

  for (let i = 0; i < 60; i++) {
    await page.waitForTimeout(2000);
    const url = page.url();

    if (
      url.includes("developer.apple.com/account") &&
      !url.includes("idmsa.apple.com") &&
      !url.includes("appleid.apple.com")
    ) {
      const signedIn = await page
        .locator(
          'a[href*="signout"], a[href*="logout"], .sign-out, [data-pageid="account"]',
        )
        .first()
        .isVisible()
        .catch(() => false);

      if (signedIn) {
        console.log("Authenticated! Session saved to browser profile.");
        await ctx.close();
        process.exit(0);
      }
    }

    if (i % 5 === 4) {
      console.log(`  Still waiting... (${(i + 1) * 2}s elapsed)`);
    }
  }

  console.log("Timeout waiting for authentication.");
  await ctx.close();
  process.exit(1);
}

main().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
