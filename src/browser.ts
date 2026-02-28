import { chromium, BrowserContext, Page } from "playwright";
import { join } from "path";
import { homedir } from "os";

const PROFILE_DIR = join(homedir(), ".apple-entitlements-mcp", "browser-profile");
const APPLE_DEV_URL = "https://developer.apple.com";

let context: BrowserContext | null = null;

export async function getBrowserContext(): Promise<BrowserContext> {
  if (context) return context;

  context = await chromium.launchPersistentContext(PROFILE_DIR, {
    headless: false,
    viewport: { width: 1280, height: 900 },
    userAgent:
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  });

  return context;
}

export async function getPage(): Promise<Page> {
  const ctx = await getBrowserContext();
  const pages = ctx.pages();
  return pages.length > 0 ? pages[0] : await ctx.newPage();
}

export async function checkAuth(): Promise<{
  authenticated: boolean;
  message: string;
}> {
  const page = await getPage();

  try {
    await page.goto(`${APPLE_DEV_URL}/account`, {
      waitUntil: "domcontentloaded",
      timeout: 15000,
    });

    // Wait a moment for any redirects
    await page.waitForTimeout(2000);

    const url = page.url();

    // If we're on the account page, we're authenticated
    if (url.includes("developer.apple.com/account")) {
      // Double-check by looking for sign-out or account indicators
      const signedIn = await page
        .locator('a[href*="signout"], a[href*="logout"], .sign-out, [data-pageid="account"]')
        .first()
        .isVisible()
        .catch(() => false);

      if (signedIn) {
        return {
          authenticated: true,
          message: "Authenticated with Apple Developer. Session is active.",
        };
      }
    }

    // If redirected to Apple ID sign-in
    if (url.includes("idmsa.apple.com") || url.includes("appleid.apple.com")) {
      return {
        authenticated: false,
        message:
          "Not authenticated. A browser window has been opened — please sign in with your Apple ID and complete 2FA. Then call check_apple_auth again to verify.",
      };
    }

    // Ambiguous state — try to detect
    return {
      authenticated: false,
      message: `Authentication status unclear (current URL: ${url}). A browser window is open — please sign in if needed, then call check_apple_auth again.`,
    };
  } catch (error) {
    return {
      authenticated: false,
      message: `Error checking auth: ${error instanceof Error ? error.message : String(error)}. A browser window should be open — please sign in manually.`,
    };
  }
}

export async function cleanup(): Promise<void> {
  if (context) {
    await context.close().catch(() => {});
    context = null;
  }
}
