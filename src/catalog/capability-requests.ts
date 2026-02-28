import { EntitlementDef, EntitlementCategory } from "./types.js";

// Portal-managed capabilities requested via Identifiers > App ID > Capability Requests tab.
// These don't have standalone form URLs — they're managed through the Apple Developer portal.
// Fields represent the information typically required when enabling these capabilities.

const portalFields = [
  {
    key: "appId",
    label: "App ID",
    altLabels: ["Bundle ID", "App Identifier", "Bundle Identifier"],
    type: "text" as const,
    required: true,
    description: "The App ID / Bundle ID to enable this capability on",
  },
  {
    key: "appName",
    label: "App Name",
    altLabels: ["App name", "Application Name", "Name"],
    type: "text" as const,
    required: true,
    description: "Name of the app",
  },
  {
    key: "justification",
    label: "Justification",
    altLabels: [
      "Reason",
      "Description",
      "Why do you need this capability",
      "Describe how your app uses this capability",
    ],
    type: "textarea" as const,
    required: true,
    description: "Justification for why this capability is needed",
  },
];

// Helper to create portal entries from compact definitions
interface CapDef {
  id: string;
  name: string;
  desc: string;
  key: string;
}

function makePortalEntries(
  defs: CapDef[],
  category: EntitlementCategory,
  platforms: string[],
): EntitlementDef[] {
  return defs.map((d) => ({
    id: d.id,
    name: d.name,
    description: d.desc,
    entitlementKey: d.key,
    category,
    platforms,
    url: null,
    fields: [...portalFields],
  }));
}

// ──────────────────────────────────────────
// iOS Capabilities (55)
// ──────────────────────────────────────────

const iosCapabilities = makePortalEntries(
  [
    { id: "ios-5g-slicing", name: "5G Network Slicing (iOS)", desc: "Use 5G network slicing for app categories", key: "com.apple.developer.networking.slicing.appcategory" },
    { id: "ios-access-wifi", name: "Access WiFi Information (iOS)", desc: "Access information about connected Wi-Fi networks", key: "com.apple.developer.networking.wifi-info" },
    { id: "ios-app-attest", name: "App Attest (iOS)", desc: "Validate app integrity with App Attest", key: "com.apple.developer.devicecheck.appattest-environment" },
    { id: "ios-app-groups", name: "App Groups (iOS)", desc: "Share data between apps and extensions using app groups", key: "com.apple.security.application-groups" },
    { id: "ios-apple-pay", name: "Apple Pay (iOS)", desc: "Enable Apple Pay for in-app payments", key: "com.apple.developer.in-app-payments" },
    { id: "ios-associated-domains", name: "Associated Domains (iOS)", desc: "Associate your app with domains for universal links and Handoff", key: "com.apple.developer.associated-domains" },
    { id: "ios-autofill-credential", name: "AutoFill Credential Provider (iOS)", desc: "Provide credentials for AutoFill", key: "com.apple.developer.authentication-services.autofill-credential-provider" },
    { id: "ios-classkit", name: "ClassKit (iOS)", desc: "Enable ClassKit for educational app experiences", key: "com.apple.developer.classkit-environment" },
    { id: "ios-communication-notifications", name: "Communication Notifications (iOS)", desc: "Display communication notifications with contact info", key: "com.apple.developer.usernotifications.communication" },
    { id: "ios-data-protection", name: "Data Protection (iOS)", desc: "Enable file-level data protection encryption", key: "com.apple.developer.default-data-protection" },
    { id: "ios-driverkit-midi", name: "DriverKit Family MIDI (iOS)", desc: "DriverKit MIDI family for audio/music devices (development only)", key: "com.apple.developer.driverkit.family.midi" },
    { id: "ios-extended-virtual-addressing", name: "Extended Virtual Addressing (iOS)", desc: "Access extended virtual address space", key: "com.apple.developer.kernel.extended-virtual-addressing" },
    { id: "ios-family-controls-dev", name: "Family Controls — Development (iOS)", desc: "Family Controls entitlement for development (not distribution)", key: "com.apple.developer.family-controls" },
    { id: "ios-fileprovider-testing", name: "FileProvider Testing Mode (iOS)", desc: "Enable FileProvider testing mode (development only)", key: "com.apple.developer.fileprovider.testing-mode" },
    { id: "ios-fonts", name: "Fonts (iOS)", desc: "Install and use custom fonts", key: "com.apple.developer.user-fonts" },
    { id: "ios-game-center", name: "Game Center (iOS)", desc: "Enable Game Center for multiplayer, leaderboards, and achievements", key: "com.apple.developer.game-center" },
    { id: "ios-group-activities", name: "Group Activities / Messages Collaboration (iOS)", desc: "Enable SharePlay, Group Activities, and Messages collaboration", key: "com.apple.developer.group-session" },
    { id: "ios-head-pose", name: "Head Pose (iOS)", desc: "Access head pose tracking data via ARKit", key: "com.apple.developer.arkit.main-camera-face-tracking" },
    { id: "ios-healthkit", name: "HealthKit (iOS)", desc: "Access health and fitness data via HealthKit", key: "com.apple.developer.healthkit" },
    { id: "ios-healthkit-recalibration", name: "HealthKit Estimate Recalibration (iOS)", desc: "Recalibrate HealthKit estimates for cardio fitness", key: "com.apple.developer.healthkit.recalibration" },
    { id: "ios-hls-interstitial", name: "HLS Interstitial Previews (iOS)", desc: "Use HLS interstitial previews in media apps", key: "com.apple.developer.hls-interstitial-previews" },
    { id: "ios-homekit", name: "HomeKit (iOS)", desc: "Control HomeKit-compatible accessories", key: "com.apple.developer.homekit" },
    { id: "ios-hotspot", name: "Hotspot Configuration (iOS)", desc: "Configure Wi-Fi hotspot settings programmatically", key: "com.apple.developer.networking.hotspot-configuration" },
    { id: "ios-icloud-cloudkit", name: "iCloud: CloudKit (iOS)", desc: "Store structured data in iCloud using CloudKit", key: "com.apple.developer.icloud-container-identifiers" },
    { id: "ios-icloud-documents", name: "iCloud: Documents (iOS)", desc: "Store documents in iCloud", key: "com.apple.developer.ubiquity-container-identifiers" },
    { id: "ios-icloud-kvstore", name: "iCloud: Key-Value Storage (iOS)", desc: "Store key-value data in iCloud", key: "com.apple.developer.ubiquity-kvstore-identifier" },
    { id: "ios-id-verifier", name: "ID Verifier — Display Only (iOS)", desc: "Display identity verification information", key: "com.apple.developer.id-verification.display-only" },
    { id: "ios-in-app-purchase", name: "In-App Purchase (iOS)", desc: "Enable in-app purchases via StoreKit", key: "com.apple.developer.in-app-purchase" },
    { id: "ios-increased-memory", name: "Increased Debugging Memory Limit (iOS)", desc: "Increase memory limit for debugging", key: "com.apple.developer.kernel.increased-memory-limit" },
    { id: "ios-inter-app-audio", name: "Inter-App Audio (iOS)", desc: "Enable audio routing between apps", key: "inter-app-audio" },
    { id: "ios-journaling-suggestions", name: "Journaling Suggestions (iOS)", desc: "Provide journaling suggestions via JournalingSuggestions framework", key: "com.apple.developer.journal.suggestions" },
    { id: "ios-keychain-sharing", name: "Keychain Sharing (iOS)", desc: "Share keychain items between apps", key: "keychain-access-groups" },
    { id: "ios-low-latency-hls", name: "Low Latency HLS (iOS)", desc: "Use low-latency HLS streaming", key: "com.apple.developer.low-latency-hls" },
    { id: "ios-maps", name: "Maps (iOS)", desc: "Use MapKit with routing directions", key: "com.apple.developer.maps" },
    { id: "ios-matter-setup", name: "Matter Allow Setup Payload (iOS)", desc: "Allow Matter device setup payload", key: "com.apple.developer.matter.allow-setup-payload" },
    { id: "ios-mdm-associated-domains", name: "MDM Managed Associated Domains (iOS)", desc: "Enable MDM-managed associated domains", key: "com.apple.developer.associated-domains.mdm-managed" },
    { id: "ios-media-device-discovery", name: "Media Device Discovery (iOS)", desc: "Discover and interact with nearby media devices", key: "com.apple.developer.media-device-discovery" },
    { id: "ios-multipath", name: "Multipath (iOS)", desc: "Use multipath TCP for improved connectivity", key: "com.apple.developer.networking.multipath" },
    { id: "ios-network-extensions", name: "Network Extensions (iOS)", desc: "Create VPN, content filter, and DNS proxy extensions", key: "com.apple.developer.networking.networkextension" },
    { id: "ios-nfc", name: "NFC Tag Reading (iOS)", desc: "Read NFC tags using Core NFC", key: "com.apple.developer.nfc.readersession.formats" },
    { id: "ios-on-demand-install", name: "On Demand Install Capable (iOS)", desc: "Support on-demand resource installation", key: "com.apple.developer.on-demand-install-capable" },
    { id: "ios-personal-vpn", name: "Personal VPN (iOS)", desc: "Create personal VPN configurations", key: "com.apple.developer.networking.vpn.api" },
    { id: "ios-push-notifications", name: "Push Notifications (iOS)", desc: "Send push notifications via APNs", key: "aps-environment" },
    { id: "ios-push-to-talk", name: "Push to Talk (iOS)", desc: "Enable push-to-talk communication", key: "com.apple.developer.push-to-talk" },
    { id: "ios-sensitive-content", name: "Sensitive Content Analysis (iOS)", desc: "Analyze and detect sensitive content", key: "com.apple.developer.sensitive-content-analysis" },
    { id: "ios-shared-with-you", name: "Shared with You (iOS)", desc: "Surface content shared via Messages in your app", key: "com.apple.developer.shared-with-you" },
    { id: "ios-sign-in-with-apple", name: "Sign in with Apple (iOS)", desc: "Enable Sign in with Apple authentication", key: "com.apple.developer.applesignin" },
    { id: "ios-sim-inserted", name: "SIM Inserted for Wireless Carriers (iOS)", desc: "Detect SIM insertion for carrier apps", key: "com.apple.developer.networking.sim-inserted" },
    { id: "ios-siri", name: "Siri (iOS)", desc: "Integrate with Siri using SiriKit intents", key: "com.apple.developer.siri" },
    { id: "ios-spatial-audio", name: "Spatial Audio Profile (iOS)", desc: "Use personalized spatial audio profiles", key: "com.apple.developer.spatial-audio.profile" },
    { id: "ios-sustained-execution", name: "Sustained Execution (iOS)", desc: "Request sustained processing time", key: "com.apple.developer.sustained-execution" },
    { id: "ios-time-sensitive-notifications", name: "Time Sensitive Notifications (iOS)", desc: "Send time-sensitive notifications that break through Focus", key: "com.apple.developer.usernotifications.time-sensitive" },
    { id: "ios-wallet", name: "Wallet (iOS)", desc: "Add passes to Apple Wallet", key: "com.apple.developer.pass-type-identifiers" },
    { id: "ios-weatherkit", name: "WeatherKit (iOS)", desc: "Access weather data via WeatherKit", key: "com.apple.developer.weatherkit" },
    { id: "ios-wireless-accessory", name: "Wireless Accessory Configuration (iOS)", desc: "Configure MFi wireless accessories", key: "com.apple.external-accessory.wireless-configuration" },
  ],
  "portal-ios",
  ["iOS"],
);

// ──────────────────────────────────────────
// watchOS Capabilities (28)
// ──────────────────────────────────────────

const watchosCapabilities = makePortalEntries(
  [
    { id: "watchos-access-wifi", name: "Access WiFi Information (watchOS)", desc: "Access information about connected Wi-Fi networks", key: "com.apple.developer.networking.wifi-info" },
    { id: "watchos-app-groups", name: "App Groups (watchOS)", desc: "Share data between apps and extensions using app groups", key: "com.apple.security.application-groups" },
    { id: "watchos-apple-pay", name: "Apple Pay (watchOS)", desc: "Enable Apple Pay on watchOS", key: "com.apple.developer.in-app-payments" },
    { id: "watchos-associated-domains", name: "Associated Domains (watchOS)", desc: "Associate your app with domains for universal links", key: "com.apple.developer.associated-domains" },
    { id: "watchos-autofill-credential", name: "AutoFill Credential Provider (watchOS)", desc: "Provide credentials for AutoFill on watchOS", key: "com.apple.developer.authentication-services.autofill-credential-provider" },
    { id: "watchos-communication-notifications", name: "Communication Notifications (watchOS)", desc: "Display communication notifications on watchOS", key: "com.apple.developer.usernotifications.communication" },
    { id: "watchos-data-protection", name: "Data Protection (watchOS)", desc: "Enable file-level data protection encryption on watchOS", key: "com.apple.developer.default-data-protection" },
    { id: "watchos-game-center", name: "Game Center (watchOS)", desc: "Enable Game Center on watchOS", key: "com.apple.developer.game-center" },
    { id: "watchos-healthkit", name: "HealthKit (watchOS)", desc: "Access health data on watchOS", key: "com.apple.developer.healthkit" },
    { id: "watchos-healthkit-recalibration", name: "HealthKit Estimate Recalibration (watchOS)", desc: "Recalibrate HealthKit estimates on watchOS", key: "com.apple.developer.healthkit.recalibration" },
    { id: "watchos-hls-interstitial", name: "HLS Interstitial Previews (watchOS)", desc: "Use HLS interstitial previews on watchOS", key: "com.apple.developer.hls-interstitial-previews" },
    { id: "watchos-homekit", name: "HomeKit (watchOS)", desc: "Control HomeKit accessories from watchOS", key: "com.apple.developer.homekit" },
    { id: "watchos-hotspot", name: "Hotspot Configuration (watchOS)", desc: "Configure Wi-Fi hotspot on watchOS", key: "com.apple.developer.networking.hotspot-configuration" },
    { id: "watchos-icloud-cloudkit", name: "iCloud: CloudKit (watchOS)", desc: "Store structured data in iCloud using CloudKit on watchOS", key: "com.apple.developer.icloud-container-identifiers" },
    { id: "watchos-icloud-documents", name: "iCloud: Documents (watchOS)", desc: "Store documents in iCloud on watchOS", key: "com.apple.developer.ubiquity-container-identifiers" },
    { id: "watchos-icloud-kvstore", name: "iCloud: Key-Value Storage (watchOS)", desc: "Store key-value data in iCloud on watchOS", key: "com.apple.developer.ubiquity-kvstore-identifier" },
    { id: "watchos-in-app-purchase", name: "In-App Purchase (watchOS)", desc: "Enable in-app purchases on watchOS", key: "com.apple.developer.in-app-purchase" },
    { id: "watchos-keychain-sharing", name: "Keychain Sharing (watchOS)", desc: "Share keychain items between apps on watchOS", key: "keychain-access-groups" },
    { id: "watchos-low-latency-hls", name: "Low Latency HLS (watchOS)", desc: "Use low-latency HLS on watchOS", key: "com.apple.developer.low-latency-hls" },
    { id: "watchos-maps", name: "Maps (watchOS)", desc: "Use MapKit on watchOS", key: "com.apple.developer.maps" },
    { id: "watchos-matter-setup", name: "Matter Allow Setup Payload (watchOS)", desc: "Allow Matter device setup on watchOS", key: "com.apple.developer.matter.allow-setup-payload" },
    { id: "watchos-push-notifications", name: "Push Notifications (watchOS)", desc: "Send push notifications on watchOS", key: "aps-environment" },
    { id: "watchos-shallow-depth-pressure", name: "Shallow Depth and Pressure (watchOS)", desc: "Access depth and water pressure data on Apple Watch Ultra", key: "com.apple.developer.submerged-shallow-depth-and-pressure" },
    { id: "watchos-sign-in-with-apple", name: "Sign in with Apple (watchOS)", desc: "Enable Sign in with Apple on watchOS", key: "com.apple.developer.applesignin" },
    { id: "watchos-siri", name: "Siri (watchOS)", desc: "Integrate with Siri on watchOS", key: "com.apple.developer.siri" },
    { id: "watchos-time-sensitive-notifications", name: "Time Sensitive Notifications (watchOS)", desc: "Send time-sensitive notifications on watchOS", key: "com.apple.developer.usernotifications.time-sensitive" },
    { id: "watchos-wallet", name: "Wallet (watchOS)", desc: "Add passes to Wallet on watchOS", key: "com.apple.developer.pass-type-identifiers" },
    { id: "watchos-weatherkit", name: "WeatherKit (watchOS)", desc: "Access weather data on watchOS", key: "com.apple.developer.weatherkit" },
  ],
  "portal-watchos",
  ["watchOS"],
);

// ──────────────────────────────────────────
// macOS Capabilities (47)
// ──────────────────────────────────────────

const macosCapabilities = makePortalEntries(
  [
    { id: "macos-app-groups", name: "App Groups (macOS)", desc: "Share data between apps and extensions using app groups", key: "com.apple.security.application-groups" },
    { id: "macos-app-sandbox", name: "App Sandbox (macOS)", desc: "Enable App Sandbox for secure app execution", key: "com.apple.security.app-sandbox" },
    { id: "macos-apple-pay", name: "Apple Pay (macOS)", desc: "Enable Apple Pay on macOS", key: "com.apple.developer.in-app-payments" },
    { id: "macos-associated-domains", name: "Associated Domains (macOS)", desc: "Associate your app with domains for universal links and Handoff", key: "com.apple.developer.associated-domains" },
    { id: "macos-autofill-credential", name: "AutoFill Credential Provider (macOS)", desc: "Provide credentials for AutoFill on macOS", key: "com.apple.developer.authentication-services.autofill-credential-provider" },
    { id: "macos-classkit", name: "ClassKit (macOS)", desc: "Enable ClassKit for educational experiences on macOS", key: "com.apple.developer.classkit-environment" },
    { id: "macos-communication-notifications", name: "Communication Notifications (macOS)", desc: "Display communication notifications on macOS", key: "com.apple.developer.usernotifications.communication" },
    { id: "macos-custom-network-protocol", name: "Custom Network Protocol (macOS)", desc: "Implement custom network protocols", key: "com.apple.developer.networking.custom-protocol" },
    { id: "macos-driverkit-audio", name: "DriverKit Audio (macOS)", desc: "DriverKit audio family for audio devices", key: "com.apple.developer.driverkit.family.audio" },
    { id: "macos-driverkit-hid", name: "DriverKit HID (macOS)", desc: "DriverKit HID family for input devices", key: "com.apple.developer.driverkit.family.hid.device" },
    { id: "macos-driverkit-midi", name: "DriverKit Family MIDI (macOS)", desc: "DriverKit MIDI family for audio/music devices (development only)", key: "com.apple.developer.driverkit.family.midi" },
    { id: "macos-driverkit-networking", name: "DriverKit Networking (macOS)", desc: "DriverKit networking family", key: "com.apple.developer.driverkit.family.networking" },
    { id: "macos-driverkit-pci", name: "DriverKit PCI (macOS)", desc: "DriverKit PCI transport family", key: "com.apple.developer.driverkit.transport.pci" },
    { id: "macos-driverkit-scsi", name: "DriverKit SCSI (macOS)", desc: "DriverKit SCSI architecture family", key: "com.apple.developer.driverkit.family.scsi" },
    { id: "macos-driverkit-serial", name: "DriverKit Serial (macOS)", desc: "DriverKit serial transport family", key: "com.apple.developer.driverkit.transport.serial" },
    { id: "macos-driverkit-usb", name: "DriverKit USB (macOS)", desc: "DriverKit USB transport family", key: "com.apple.developer.driverkit.transport.usb" },
    { id: "macos-endpoint-security", name: "Endpoint Security (macOS)", desc: "Use Endpoint Security framework for security products", key: "com.apple.developer.endpoint-security.client" },
    { id: "macos-fileprovider-testing", name: "FileProvider Testing Mode (macOS)", desc: "Enable FileProvider testing mode (development only)", key: "com.apple.developer.fileprovider.testing-mode" },
    { id: "macos-fskit-module", name: "FSKit Module (macOS)", desc: "Create file system extensions using FSKit", key: "com.apple.developer.fskit.module" },
    { id: "macos-game-center", name: "Game Center (macOS)", desc: "Enable Game Center on macOS", key: "com.apple.developer.game-center" },
    { id: "macos-head-pose", name: "Head Pose (macOS)", desc: "Access head pose tracking data on macOS", key: "com.apple.developer.arkit.main-camera-face-tracking" },
    { id: "macos-hls-interstitial", name: "HLS Interstitial Previews (macOS)", desc: "Use HLS interstitial previews on macOS", key: "com.apple.developer.hls-interstitial-previews" },
    { id: "macos-homekit", name: "HomeKit (macOS)", desc: "Control HomeKit accessories from macOS", key: "com.apple.developer.homekit" },
    { id: "macos-icloud-cloudkit", name: "iCloud: CloudKit (macOS)", desc: "Store structured data in iCloud using CloudKit on macOS", key: "com.apple.developer.icloud-container-identifiers" },
    { id: "macos-icloud-documents", name: "iCloud: Documents (macOS)", desc: "Store documents in iCloud on macOS", key: "com.apple.developer.ubiquity-container-identifiers" },
    { id: "macos-icloud-kvstore", name: "iCloud: Key-Value Storage (macOS)", desc: "Store key-value data in iCloud on macOS", key: "com.apple.developer.ubiquity-kvstore-identifier" },
    { id: "macos-in-app-purchase", name: "In-App Purchase (macOS)", desc: "Enable in-app purchases on macOS", key: "com.apple.developer.in-app-purchase" },
    { id: "macos-keychain-sharing", name: "Keychain Sharing (macOS)", desc: "Share keychain items between apps on macOS", key: "keychain-access-groups" },
    { id: "macos-low-latency-hls", name: "Low Latency HLS (macOS)", desc: "Use low-latency HLS streaming on macOS", key: "com.apple.developer.low-latency-hls" },
    { id: "macos-managed-app-install", name: "Managed App Installation UI (macOS)", desc: "Show managed app installation UI", key: "com.apple.developer.managed-app-installation" },
    { id: "macos-maps", name: "Maps (macOS)", desc: "Use MapKit on macOS", key: "com.apple.developer.maps" },
    { id: "macos-matter-setup", name: "Matter Allow Setup Payload (macOS)", desc: "Allow Matter device setup on macOS", key: "com.apple.developer.matter.allow-setup-payload" },
    { id: "macos-mdm-associated-domains", name: "MDM Managed Associated Domains (macOS)", desc: "Enable MDM-managed associated domains on macOS", key: "com.apple.developer.associated-domains.mdm-managed" },
    { id: "macos-media-ext-format-reader", name: "Media Extension Format Reader (macOS)", desc: "Create media format reader extensions", key: "com.apple.developer.media-extension.format-reader" },
    { id: "macos-media-ext-video-decoder", name: "Media Extension Video Decoder (macOS)", desc: "Create media video decoder extensions", key: "com.apple.developer.media-extension.video-decoder" },
    { id: "macos-messages-collaboration", name: "Messages Collaboration (macOS)", desc: "Enable Messages collaboration features on macOS", key: "com.apple.developer.group-session" },
    { id: "macos-network-extensions", name: "Network Extensions (macOS)", desc: "Create VPN, content filter, and DNS proxy extensions on macOS", key: "com.apple.developer.networking.networkextension" },
    { id: "macos-personal-vpn", name: "Personal VPN (macOS)", desc: "Create personal VPN configurations on macOS", key: "com.apple.developer.networking.vpn.api" },
    { id: "macos-push-notifications", name: "Push Notifications (macOS)", desc: "Send push notifications on macOS", key: "aps-environment" },
    { id: "macos-sensitive-content", name: "Sensitive Content Analysis (macOS)", desc: "Analyze and detect sensitive content on macOS", key: "com.apple.developer.sensitive-content-analysis" },
    { id: "macos-shared-with-you", name: "Shared with You (macOS)", desc: "Surface content shared via Messages on macOS", key: "com.apple.developer.shared-with-you" },
    { id: "macos-sign-in-with-apple", name: "Sign in with Apple (macOS)", desc: "Enable Sign in with Apple on macOS", key: "com.apple.developer.applesignin" },
    { id: "macos-spatial-audio", name: "Spatial Audio Profile (macOS)", desc: "Use personalized spatial audio profiles on macOS", key: "com.apple.developer.spatial-audio.profile" },
    { id: "macos-system-extension", name: "System Extensions (macOS)", desc: "Install system extensions on macOS", key: "com.apple.developer.system-extension.install" },
    { id: "macos-time-sensitive-notifications", name: "Time Sensitive Notifications (macOS)", desc: "Send time-sensitive notifications on macOS", key: "com.apple.developer.usernotifications.time-sensitive" },
    { id: "macos-vmnet", name: "VMNet (macOS)", desc: "Use virtual networking for VMs", key: "com.apple.developer.vmnet" },
    { id: "macos-weatherkit", name: "WeatherKit (macOS)", desc: "Access weather data on macOS", key: "com.apple.developer.weatherkit" },
  ],
  "portal-macos",
  ["macOS"],
);

// ──────────────────────────────────────────
// tvOS Capabilities (24)
// ──────────────────────────────────────────

const tvosCapabilities = makePortalEntries(
  [
    { id: "tvos-app-attest", name: "App Attest (tvOS)", desc: "Validate app integrity on tvOS", key: "com.apple.developer.devicecheck.appattest-environment" },
    { id: "tvos-app-groups", name: "App Groups (tvOS)", desc: "Share data between apps and extensions on tvOS", key: "com.apple.security.application-groups" },
    { id: "tvos-associated-domains", name: "Associated Domains (tvOS)", desc: "Associate your app with domains on tvOS", key: "com.apple.developer.associated-domains" },
    { id: "tvos-data-protection", name: "Data Protection (tvOS)", desc: "Enable file-level data protection on tvOS", key: "com.apple.developer.default-data-protection" },
    { id: "tvos-extended-virtual-addressing", name: "Extended Virtual Addressing (tvOS)", desc: "Access extended virtual address space on tvOS", key: "com.apple.developer.kernel.extended-virtual-addressing" },
    { id: "tvos-game-center", name: "Game Center (tvOS)", desc: "Enable Game Center on tvOS", key: "com.apple.developer.game-center" },
    { id: "tvos-game-controllers", name: "Game Controllers (tvOS)", desc: "Support game controllers on tvOS", key: "com.apple.developer.game-controllers" },
    { id: "tvos-group-activities", name: "Group Activities (tvOS)", desc: "Enable SharePlay and Group Activities on tvOS", key: "com.apple.developer.group-session" },
    { id: "tvos-head-pose", name: "Head Pose (tvOS)", desc: "Access head pose tracking data on tvOS", key: "com.apple.developer.arkit.main-camera-face-tracking" },
    { id: "tvos-hls-interstitial", name: "HLS Interstitial Previews (tvOS)", desc: "Use HLS interstitial previews on tvOS", key: "com.apple.developer.hls-interstitial-previews" },
    { id: "tvos-homekit", name: "HomeKit (tvOS)", desc: "Control HomeKit accessories from tvOS", key: "com.apple.developer.homekit" },
    { id: "tvos-icloud-cloudkit", name: "iCloud: CloudKit (tvOS)", desc: "Store structured data in iCloud using CloudKit on tvOS", key: "com.apple.developer.icloud-container-identifiers" },
    { id: "tvos-icloud-kvstore", name: "iCloud: Key-Value Storage (tvOS)", desc: "Store key-value data in iCloud on tvOS", key: "com.apple.developer.ubiquity-kvstore-identifier" },
    { id: "tvos-in-app-purchase", name: "In-App Purchase (tvOS)", desc: "Enable in-app purchases on tvOS", key: "com.apple.developer.in-app-purchase" },
    { id: "tvos-keychain-sharing", name: "Keychain Sharing (tvOS)", desc: "Share keychain items between apps on tvOS", key: "keychain-access-groups" },
    { id: "tvos-low-latency-hls", name: "Low Latency HLS (tvOS)", desc: "Use low-latency HLS on tvOS", key: "com.apple.developer.low-latency-hls" },
    { id: "tvos-maps", name: "Maps (tvOS)", desc: "Use MapKit on tvOS", key: "com.apple.developer.maps" },
    { id: "tvos-matter-setup", name: "Matter Allow Setup Payload (tvOS)", desc: "Allow Matter device setup on tvOS", key: "com.apple.developer.matter.allow-setup-payload" },
    { id: "tvos-push-notifications", name: "Push Notifications (tvOS)", desc: "Send push notifications on tvOS", key: "aps-environment" },
    { id: "tvos-sign-in-with-apple", name: "Sign in with Apple (tvOS)", desc: "Enable Sign in with Apple on tvOS", key: "com.apple.developer.applesignin" },
    { id: "tvos-siri", name: "Siri (tvOS)", desc: "Integrate with Siri on tvOS", key: "com.apple.developer.siri" },
    { id: "tvos-spatial-audio", name: "Spatial Audio Profile (tvOS)", desc: "Use personalized spatial audio on tvOS", key: "com.apple.developer.spatial-audio.profile" },
    { id: "tvos-user-management", name: "User Management (tvOS)", desc: "Support multi-user management on tvOS", key: "com.apple.developer.user-management" },
    { id: "tvos-weatherkit", name: "WeatherKit (tvOS)", desc: "Access weather data on tvOS", key: "com.apple.developer.weatherkit" },
  ],
  "portal-tvos",
  ["tvOS"],
);

// ──────────────────────────────────────────
// visionOS Capabilities (30)
// ──────────────────────────────────────────

const visionosCapabilities = makePortalEntries(
  [
    { id: "visionos-app-attest", name: "App Attest (visionOS)", desc: "Validate app integrity on visionOS", key: "com.apple.developer.devicecheck.appattest-environment" },
    { id: "visionos-app-groups", name: "App Groups (visionOS)", desc: "Share data between apps and extensions on visionOS", key: "com.apple.security.application-groups" },
    { id: "visionos-apple-pay", name: "Apple Pay (visionOS)", desc: "Enable Apple Pay on visionOS", key: "com.apple.developer.in-app-payments" },
    { id: "visionos-associated-domains", name: "Associated Domains (visionOS)", desc: "Associate your app with domains on visionOS", key: "com.apple.developer.associated-domains" },
    { id: "visionos-autofill-credential", name: "AutoFill Credential Provider (visionOS)", desc: "Provide credentials for AutoFill on visionOS", key: "com.apple.developer.authentication-services.autofill-credential-provider" },
    { id: "visionos-classkit", name: "ClassKit (visionOS)", desc: "Enable ClassKit on visionOS", key: "com.apple.developer.classkit-environment" },
    { id: "visionos-communication-notifications", name: "Communication Notifications (visionOS)", desc: "Display communication notifications on visionOS", key: "com.apple.developer.usernotifications.communication" },
    { id: "visionos-extended-virtual-addressing", name: "Extended Virtual Addressing (visionOS)", desc: "Access extended virtual address space on visionOS", key: "com.apple.developer.kernel.extended-virtual-addressing" },
    { id: "visionos-fileprovider-testing", name: "FileProvider Testing Mode (visionOS)", desc: "Enable FileProvider testing mode on visionOS", key: "com.apple.developer.fileprovider.testing-mode" },
    { id: "visionos-fonts", name: "Fonts (visionOS)", desc: "Install and use custom fonts on visionOS", key: "com.apple.developer.user-fonts" },
    { id: "visionos-game-center", name: "Game Center (visionOS)", desc: "Enable Game Center on visionOS", key: "com.apple.developer.game-center" },
    { id: "visionos-group-activities", name: "Group Activities / Messages Collaboration (visionOS)", desc: "Enable SharePlay, Group Activities, and Messages collaboration on visionOS", key: "com.apple.developer.group-session" },
    { id: "visionos-healthkit", name: "HealthKit (visionOS)", desc: "Access health data on visionOS", key: "com.apple.developer.healthkit" },
    { id: "visionos-healthkit-recalibration", name: "HealthKit Estimate Recalibration (visionOS)", desc: "Recalibrate HealthKit estimates on visionOS", key: "com.apple.developer.healthkit.recalibration" },
    { id: "visionos-homekit", name: "HomeKit (visionOS)", desc: "Control HomeKit accessories from visionOS", key: "com.apple.developer.homekit" },
    { id: "visionos-hotspot", name: "Hotspot Configuration (visionOS)", desc: "Configure Wi-Fi hotspot on visionOS", key: "com.apple.developer.networking.hotspot-configuration" },
    { id: "visionos-icloud", name: "iCloud (visionOS)", desc: "Store data in iCloud on visionOS", key: "com.apple.developer.icloud-container-identifiers" },
    { id: "visionos-increased-memory", name: "Increased Memory Limit (visionOS)", desc: "Increase memory limit on visionOS", key: "com.apple.developer.kernel.increased-memory-limit" },
    { id: "visionos-matter-setup", name: "Matter Allow Setup Payload (visionOS)", desc: "Allow Matter device setup on visionOS", key: "com.apple.developer.matter.allow-setup-payload" },
    { id: "visionos-media-device-discovery", name: "Media Device Discovery (visionOS)", desc: "Discover and interact with nearby media devices on visionOS", key: "com.apple.developer.media-device-discovery" },
    { id: "visionos-multipath", name: "Multipath (visionOS)", desc: "Use multipath TCP on visionOS", key: "com.apple.developer.networking.multipath" },
    { id: "visionos-network-extensions", name: "Network Extensions (visionOS)", desc: "Create VPN, content filter, and DNS proxy extensions on visionOS", key: "com.apple.developer.networking.networkextension" },
    { id: "visionos-personal-vpn", name: "Personal VPN (visionOS)", desc: "Create personal VPN configurations on visionOS", key: "com.apple.developer.networking.vpn.api" },
    { id: "visionos-shared-with-you", name: "Shared with You (visionOS)", desc: "Surface content shared via Messages on visionOS", key: "com.apple.developer.shared-with-you" },
    { id: "visionos-sign-in-with-apple", name: "Sign in with Apple (visionOS)", desc: "Enable Sign in with Apple on visionOS", key: "com.apple.developer.applesignin" },
    { id: "visionos-siri", name: "Siri (visionOS)", desc: "Integrate with Siri on visionOS", key: "com.apple.developer.siri" },
    { id: "visionos-spatial-audio", name: "Spatial Audio Profile (visionOS)", desc: "Use personalized spatial audio on visionOS", key: "com.apple.developer.spatial-audio.profile" },
    { id: "visionos-sustained-execution", name: "Sustained Execution (visionOS)", desc: "Request sustained processing time on visionOS", key: "com.apple.developer.sustained-execution" },
    { id: "visionos-wallet", name: "Wallet (visionOS)", desc: "Add passes to Wallet on visionOS", key: "com.apple.developer.pass-type-identifiers" },
    { id: "visionos-weatherkit", name: "WeatherKit (visionOS)", desc: "Access weather data on visionOS", key: "com.apple.developer.weatherkit" },
  ],
  "portal-visionos",
  ["visionOS"],
);

export const capabilityRequests: EntitlementDef[] = [
  ...iosCapabilities,
  ...watchosCapabilities,
  ...macosCapabilities,
  ...tvosCapabilities,
  ...visionosCapabilities,
];
