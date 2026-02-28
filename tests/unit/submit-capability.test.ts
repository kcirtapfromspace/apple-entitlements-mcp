import { describe, it, expect, vi, beforeEach } from "vitest";
import { createMockPage } from "../helpers/mock-page.js";

// Mock browser module before importing the handler
vi.mock("../../src/browser.js", () => ({
  getPage: vi.fn(),
  getBrowserContext: vi.fn(),
  checkAuth: vi.fn(),
  cleanup: vi.fn(),
}));

const { getPage } = await import("../../src/browser.js");
const { handleSubmitCapability } = await import(
  "../../src/tools/submit-capability.js"
);

function parseResult(
  result: Awaited<ReturnType<typeof handleSubmitCapability>>,
) {
  return JSON.parse(result.content[0].text);
}

describe("handleSubmitCapability", () => {
  let mockPage: ReturnType<typeof createMockPage>;

  beforeEach(() => {
    vi.clearAllMocks();
    mockPage = createMockPage();
    vi.mocked(getPage).mockResolvedValue(mockPage.page as any);
  });

  it("returns error for unknown capability ID", async () => {
    const data = parseResult(
      await handleSubmitCapability({
        entitlementId: "nonexistent",
        appId: "com.example.app",
        values: {},
        dryRun: true,
      }),
    );

    expect(data.success).toBe(false);
    expect(data.error).toContain("Unknown portal capability");
    expect(getPage).not.toHaveBeenCalled();
  });

  it("returns error when redirected to login page", async () => {
    mockPage.setUrl("https://idmsa.apple.com/IDMSWebAuth/signin");

    const data = parseResult(
      await handleSubmitCapability({
        entitlementId: "ios-apple-pay",
        appId: "com.example.app",
        values: {},
        dryRun: true,
      }),
    );

    expect(data.success).toBe(false);
    expect(data.error).toContain("sign-in");
  });

  it("returns error when redirected to appleid.apple.com", async () => {
    mockPage.setUrl("https://appleid.apple.com/auth/authorize");

    const data = parseResult(
      await handleSubmitCapability({
        entitlementId: "ios-apple-pay",
        appId: "com.example.app",
        values: {},
        dryRun: true,
      }),
    );

    expect(data.success).toBe(false);
    expect(data.error).toContain("sign-in");
  });

  it("navigates to portal identifiers URL", async () => {
    mockPage.setUrl(
      "https://developer.apple.com/account/resources/identifiers/list",
    );

    await handleSubmitCapability({
      entitlementId: "ios-apple-pay",
      appId: "com.example.app",
      values: {},
      dryRun: true,
    });

    expect(mockPage.page.goto).toHaveBeenCalledWith(
      "https://developer.apple.com/account/resources/identifiers/list",
      expect.objectContaining({ waitUntil: "domcontentloaded" }),
    );
  });

  it("dry-run returns success when App ID is found", async () => {
    mockPage.setUrl(
      "https://developer.apple.com/account/resources/identifiers/list",
    );

    // Mock: App ID link is visible and clickable
    const appIdLocator = mockPage.createEmptyLocator();
    appIdLocator.count.mockResolvedValue(1);
    appIdLocator.isVisible.mockResolvedValue(true);
    appIdLocator.click.mockResolvedValue(undefined);
    appIdLocator.first.mockReturnValue(appIdLocator);
    mockPage.page.getByText.mockReturnValue(appIdLocator);

    // Mock: capability tab
    const tabLocator = mockPage.createEmptyLocator();
    tabLocator.isVisible.mockResolvedValue(false);
    tabLocator.first.mockReturnValue(tabLocator);
    mockPage.page.getByRole.mockReturnValue(tabLocator);

    // Register portal fields
    mockPage.addField("App ID");
    mockPage.addField("App Name");
    mockPage.addField("Justification");

    const data = parseResult(
      await handleSubmitCapability({
        entitlementId: "ios-apple-pay",
        appId: "com.example.app",
        values: {
          appName: "TestApp",
          justification: "For testing",
        },
        dryRun: true,
      }),
    );

    expect(data.success).toBe(true);
    expect(data.action).toBe("dry_run");
    expect(data.entitlement).toBe("Apple Pay (iOS)");
    expect(data.appId).toBe("com.example.app");
  });

  it("returns error when App ID is not found and no search field", async () => {
    mockPage.setUrl(
      "https://developer.apple.com/account/resources/identifiers/list",
    );

    // App ID link not visible, search field not visible
    const emptyLocator = mockPage.createEmptyLocator();
    emptyLocator.isVisible.mockResolvedValue(false);
    emptyLocator.first.mockReturnValue(emptyLocator);
    mockPage.page.getByText.mockReturnValue(emptyLocator);
    mockPage.page.getByPlaceholder.mockReturnValue(emptyLocator);

    const data = parseResult(
      await handleSubmitCapability({
        entitlementId: "ios-apple-pay",
        appId: "com.nonexistent.app",
        values: {},
        dryRun: true,
      }),
    );

    expect(data.success).toBe(false);
    expect(data.error).toContain("not found");
  });
});
