/** Sample values for all field keys used across entitlement forms. */
export const SAMPLE_VALUES: Record<string, string> = {
  // ── Common / read-only (included for completeness but skipped by fill engine) ──
  contactName: "Test Developer",
  contactEmail: "test@example.com",

  // ── family-controls ──
  website: "https://example.com",
  appName: "TestApp",
  appStoreUrl: "https://apps.apple.com/app/id1234567890",
  appAppleId: "1234567890",
  bundleId: "com.example.testapp",
  appUserType: "Both",
  purposeOfApp: "Parental monitoring and screen time management.",
  offersFamilySharing: "Yes",
  appCategoryDescribes: "Education",
  onlyUsedAsDescribed: "Yes",
  shareUsageDataBeyond: "No",
  usesAdBlocking: "No",
  designedForEnterpriseEnv: "No",
  describeAppExperience: "A comprehensive parental controls experience.",
  describeParentalGate: "Standard parental gate with PIN verification.",
  chkAgree: "true",

  // ── system-extension ──
  companyUrl: "https://example.com",
  entitlementType: "DriverKit",
  appDescription: "A hardware driver for USB peripherals.",
  transportUSB: "true",
  transportPCI: "false",
  transportSPI: "false",
  transportI2C: "false",
  transportSerial: "false",
  transportNetworking: "false",
  transportBlock: "false",
  transportSCSI: "false",
  transportHID: "false",
  transportAudio: "false",
  usbVendorId: "0x1234",
  pciVendorId: "0x5678",
  userClientBundleIds: "com.example.driver.client",

  // ── multicast-networking ──
  appleIdOfApp: "9876543210",
  appCategory: "IoT / Smart Home",
  describeApp: "A smart home control application.",
  explainWhyAppNeedsThis: "Needs multicast for device discovery on local network.",

  // ── entitlement-migration ──
  entitlementsToMigrate: "com.apple.developer.healthkit from team ABC to team XYZ.",
};
