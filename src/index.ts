import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { checkAuthSchema, handleCheckAuth } from "./tools/check-auth.js";
import {
  listEntitlementsSchema,
  handleListEntitlements,
} from "./tools/list-entitlements.js";
import {
  submitRequestSchema,
  handleSubmitRequest,
} from "./tools/submit-request.js";
import {
  submitCapabilitySchema,
  handleSubmitCapability,
} from "./tools/submit-capability.js";
import { cleanup } from "./browser.js";

const server = new McpServer({
  name: "apple-entitlements",
  version: "1.0.0",
});

server.tool(
  "check_apple_auth",
  "Verify Apple Developer login status. Opens a headed browser for manual sign-in + 2FA if not authenticated. Cookies persist across restarts.",
  checkAuthSchema.shape,
  handleCheckAuth
);

server.tool(
  "list_entitlements",
  "Browse/search the catalog of Apple entitlements and capabilities. Returns required fields for each. Use this to find the entitlement ID before calling submit tools.",
  listEntitlementsSchema.shape,
  handleListEntitlements
);

server.tool(
  "submit_entitlement_request",
  "Fill and submit a standalone Apple entitlement request form (developer.apple.com/contact/request/*). Supports dryRun mode to fill without submitting.",
  submitRequestSchema.shape,
  handleSubmitRequest
);

server.tool(
  "submit_capability_request",
  "Navigate the Apple Developer portal to enable a capability on an App ID (Identifiers → App ID → Capabilities). Supports dryRun mode.",
  submitCapabilitySchema.shape,
  handleSubmitCapability
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error("Fatal error:", error);
  cleanup().finally(() => process.exit(1));
});

process.on("SIGINT", () => {
  cleanup().finally(() => process.exit(0));
});

process.on("SIGTERM", () => {
  cleanup().finally(() => process.exit(0));
});
