import { describe, it, expect, vi, beforeEach } from "vitest";
import { createMockPage } from "../helpers/mock-page.js";

// Mock browser module before importing the handler
vi.mock("../../src/browser.js", () => ({
  getPage: vi.fn(),
  getBrowserContext: vi.fn(),
  checkAuth: vi.fn(),
  cleanup: vi.fn(),
}));

// Must import after vi.mock
const { getPage } = await import("../../src/browser.js");
const { handleSubmitRequest } = await import(
  "../../src/tools/submit-request.js"
);

function parseResult(result: Awaited<ReturnType<typeof handleSubmitRequest>>) {
  return JSON.parse(result.content[0].text);
}

describe("handleSubmitRequest", () => {
  let mockPage: ReturnType<typeof createMockPage>;

  beforeEach(() => {
    vi.clearAllMocks();
    mockPage = createMockPage();
    vi.mocked(getPage).mockResolvedValue(mockPage.page as any);
  });

  it("returns error for unknown entitlement ID", async () => {
    const data = parseResult(
      await handleSubmitRequest({
        entitlementId: "nonexistent",
        values: {},
        dryRun: true,
      }),
    );

    expect(data.success).toBe(false);
    expect(data.error).toContain("Unknown standalone entitlement");
    expect(getPage).not.toHaveBeenCalled();
  });

  it("returns error for removed entitlement IDs", async () => {
    for (const removedId of ["driverkit", "carplay", "network-extension"]) {
      const data = parseResult(
        await handleSubmitRequest({
          entitlementId: removedId,
          values: {},
          dryRun: true,
        }),
      );
      expect(data.success).toBe(false);
      expect(data.error).toContain("Unknown standalone entitlement");
    }
  });

  it("returns error when redirected to login page", async () => {
    mockPage.setUrl("https://idmsa.apple.com/IDMSWebAuth/signin");

    const data = parseResult(
      await handleSubmitRequest({
        entitlementId: "family-controls",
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
      await handleSubmitRequest({
        entitlementId: "family-controls",
        values: {},
        dryRun: true,
      }),
    );

    expect(data.success).toBe(false);
    expect(data.error).toContain("sign-in");
  });

  it("navigates to the correct URL for the entitlement", async () => {
    mockPage.setUrl(
      "https://developer.apple.com/contact/request/family-controls-distribution",
    );

    await handleSubmitRequest({
      entitlementId: "family-controls",
      values: {},
      dryRun: true,
    });

    expect(mockPage.page.goto).toHaveBeenCalledWith(
      "https://developer.apple.com/contact/request/family-controls-distribution",
      expect.objectContaining({ waitUntil: "domcontentloaded" }),
    );
  });

  it("dry-run fills the form and returns success with action: dry_run", async () => {
    mockPage.setUrl(
      "https://developer.apple.com/contact/request/family-controls-distribution",
    );

    // Register labels matching family-controls form fields (non-readOnly)
    // Root fields
    mockPage.addField("What is the name of your app?");
    mockPage.addField("What is your app Apple ID?");
    mockPage.addField("What is the Bundle ID for this app?");
    mockPage.addField("Is this app for parents, an individual user, or both?");
    mockPage.addField("I acknowledge that the information I have provided is accurate", { checked: false });
    // Dependent fields (appear after appUserType is filled)
    mockPage.addField("What is the primary purpose of the app?");
    mockPage.addField("Does your app offer Family Sharing?");
    mockPage.addField("Which App Store category best describes your app?");
    mockPage.addField("Will these APIs only be used for the purpose you described above?");
    mockPage.addField("Will you share Screen Time usage data beyond this app?");
    mockPage.addField("Does this app use or enable ad blocking?");
    mockPage.addField("Is this app designed for enterprise environments?");
    mockPage.addField("Please describe the app experience for the user");
    mockPage.addField("Please describe your parental gate implementation");

    const data = parseResult(
      await handleSubmitRequest({
        entitlementId: "family-controls",
        values: {
          appName: "TestApp",
          appAppleId: "1234567890",
          bundleId: "com.example.testapp",
          appUserType: "Both",
          chkAgree: "true",
          purposeOfApp: "Parental monitoring.",
          offersFamilySharing: "Yes",
          appCategoryDescribes: "Education",
          onlyUsedAsDescribed: "Yes",
          shareUsageDataBeyond: "No",
          usesAdBlocking: "No",
          designedForEnterpriseEnv: "No",
          describeAppExperience: "A comprehensive parental controls experience.",
          describeParentalGate: "Standard PIN verification.",
        },
        dryRun: true,
      }),
    );

    expect(data.success).toBe(true);
    expect(data.action).toBe("dry_run");
    expect(data.entitlement).toBe("Family Controls");
    expect(data.filledFields).toContain("appName");
    expect(data.filledFields).toContain("appAppleId");
    expect(data.filledFields).toContain("bundleId");
    expect(data.filledFields).toContain("appUserType");
    expect(data.filledFields).toContain("chkAgree");
    expect(data.filledFields).toContain("purposeOfApp");
    // readOnly fields should be in skippedReadOnly
    expect(data.skippedReadOnly).toContain("contactName");
    expect(data.skippedReadOnly).toContain("contactEmail");
  });

  it("returns fill failure details when fields cannot be found", async () => {
    mockPage.setUrl(
      "https://developer.apple.com/contact/request/family-controls-distribution",
    );
    // Don't register any fields — all will fail to be found

    const data = parseResult(
      await handleSubmitRequest({
        entitlementId: "family-controls",
        values: {
          appName: "TestApp",
          appAppleId: "1234567890",
          bundleId: "com.example.testapp",
          appUserType: "Both",
          chkAgree: "true",
        },
        dryRun: true,
      }),
    );

    expect(data.success).toBe(false);
    expect(data.error).toContain("could not be filled");
    expect(data.failedFields.length).toBeGreaterThan(0);
    expect(data.diagnostics).toBeDefined();
    expect(data.skippedReadOnly).toContain("contactName");
  });

  it("returns error when required values are missing", async () => {
    mockPage.setUrl(
      "https://developer.apple.com/contact/request/family-controls-distribution",
    );

    const data = parseResult(
      await handleSubmitRequest({
        entitlementId: "family-controls",
        values: { appName: "Test" }, // missing other required fields
        dryRun: true,
      }),
    );

    expect(data.success).toBe(false);
    expect(data.failedFields.length).toBeGreaterThan(0);
  });

  it("navigates to correct URL for multicast-networking", async () => {
    mockPage.setUrl(
      "https://developer.apple.com/contact/request/networking-multicast",
    );

    await handleSubmitRequest({
      entitlementId: "multicast-networking",
      values: {},
      dryRun: true,
    });

    expect(mockPage.page.goto).toHaveBeenCalledWith(
      "https://developer.apple.com/contact/request/networking-multicast",
      expect.objectContaining({ waitUntil: "domcontentloaded" }),
    );
  });

  it("navigates to correct URL for entitlement-migration", async () => {
    mockPage.setUrl(
      "https://developer.apple.com/contact/request/entitlement-migration-requests",
    );

    await handleSubmitRequest({
      entitlementId: "entitlement-migration",
      values: {},
      dryRun: true,
    });

    expect(mockPage.page.goto).toHaveBeenCalledWith(
      "https://developer.apple.com/contact/request/entitlement-migration-requests",
      expect.objectContaining({ waitUntil: "domcontentloaded" }),
    );
  });
});
