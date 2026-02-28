import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock browser module
vi.mock("../../src/browser.js", () => ({
  getPage: vi.fn(),
  getBrowserContext: vi.fn(),
  checkAuth: vi.fn(),
  cleanup: vi.fn(),
}));

const { checkAuth } = await import("../../src/browser.js");
const { handleCheckAuth } = await import("../../src/tools/check-auth.js");

describe("handleCheckAuth", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("passes through authenticated result", async () => {
    vi.mocked(checkAuth).mockResolvedValue({
      authenticated: true,
      message: "Authenticated with Apple Developer. Session is active.",
    });

    const result = await handleCheckAuth();
    const data = JSON.parse(result.content[0].text);

    expect(data.authenticated).toBe(true);
    expect(data.message).toContain("Authenticated");
  });

  it("passes through not-authenticated result", async () => {
    vi.mocked(checkAuth).mockResolvedValue({
      authenticated: false,
      message: "Not authenticated. A browser window has been opened.",
    });

    const result = await handleCheckAuth();
    const data = JSON.parse(result.content[0].text);

    expect(data.authenticated).toBe(false);
    expect(data.message).toContain("Not authenticated");
  });

  it("passes through ambiguous auth state", async () => {
    vi.mocked(checkAuth).mockResolvedValue({
      authenticated: false,
      message: "Authentication status unclear (current URL: https://example.com).",
    });

    const result = await handleCheckAuth();
    const data = JSON.parse(result.content[0].text);

    expect(data.authenticated).toBe(false);
    expect(data.message).toContain("unclear");
  });

  it("passes through error state", async () => {
    vi.mocked(checkAuth).mockResolvedValue({
      authenticated: false,
      message: "Error checking auth: timeout",
    });

    const result = await handleCheckAuth();
    const data = JSON.parse(result.content[0].text);

    expect(data.authenticated).toBe(false);
    expect(data.message).toContain("Error");
  });
});
