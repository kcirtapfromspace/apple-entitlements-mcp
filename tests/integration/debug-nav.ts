import { chromium } from "playwright";
import { join } from "path";
import { homedir } from "os";

const PROFILE_DIR = join(homedir(), ".apple-entitlements-mcp", "browser-profile");

async function main() {
  const ctx = await chromium.launchPersistentContext(PROFILE_DIR, {
    headless: false,
    viewport: { width: 1280, height: 900 },
    userAgent:
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  });

  const page = ctx.pages()[0] ?? await ctx.newPage();

  const url = "https://developer.apple.com/contact/request/family-controls-distribution";
  console.log(`Navigating to: ${url}`);
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 15000 });

  console.log(`URL immediately after goto: ${page.url()}`);
  await page.waitForTimeout(2000);
  console.log(`URL after 2s wait: ${page.url()}`);
  await page.waitForTimeout(3000);
  console.log(`URL after 5s total: ${page.url()}`);

  // Check what's on the page
  const title = await page.title();
  console.log(`Page title: ${title}`);

  const bodyText = await page.locator("body").textContent().catch(() => "failed");
  console.log(`Body text (first 500 chars): ${bodyText?.slice(0, 500)}`);

  await ctx.close();
}

main().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
