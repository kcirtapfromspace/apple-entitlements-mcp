export type FieldType = "text" | "textarea" | "select" | "checkbox" | "radio";

export interface FieldDef {
  key: string;
  label: string;
  altLabels?: string[];
  type: FieldType;
  required: boolean;
  description: string;
  options?: string[]; // for select/radio fields
  readOnly?: boolean; // auto-filled by Apple, skip during fill
  dependsOn?: {
    fieldKey: string; // which field must be filled first
    values?: string[]; // if set, parent must match one of these
  };
  formName?: string; // HTML name= attribute for fallback locator
}

export type EntitlementCategory =
  | "standalone"
  | "portal-ios"
  | "portal-watchos"
  | "portal-macos"
  | "portal-tvos"
  | "portal-visionos";

export interface EntitlementDef {
  id: string;
  name: string;
  description: string;
  entitlementKey: string;
  category: EntitlementCategory;
  platforms: string[];
  url: string | null; // standalone form URL, null for portal-managed
  fields: FieldDef[];
}
