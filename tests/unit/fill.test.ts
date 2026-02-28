import { describe, it, expect, beforeEach } from "vitest";
import { fillForm } from "../../src/fill.js";
import { FieldDef } from "../../src/catalog/types.js";
import { standaloneForms } from "../../src/catalog/standalone-forms.js";
import { createMockPage, FillLogEntry } from "../helpers/mock-page.js";
import { SAMPLE_VALUES } from "../helpers/fixtures.js";

// ── Core fill engine tests ──

describe("fillForm", () => {
  let page: ReturnType<typeof createMockPage>["page"];
  let fillLog: FillLogEntry[];
  let addField: ReturnType<typeof createMockPage>["addField"];

  beforeEach(() => {
    ({ page, fillLog, addField } = createMockPage());
  });

  it("fills a text field by primary label", async () => {
    addField("First Name");
    const fields: FieldDef[] = [
      {
        key: "firstName",
        label: "First Name",
        type: "text",
        required: true,
        description: "First name",
      },
    ];

    const result = await fillForm(page as any, fields, {
      firstName: "Alice",
    });

    expect(result.success).toBe(true);
    expect(result.filledFields).toContain("firstName");
    expect(fillLog).toEqual([
      { method: "fill", label: "First Name", value: "Alice" },
    ]);
  });

  it("falls back to altLabel when primary label is not found", async () => {
    addField("Email Address"); // altLabel, not primary "Email"
    const fields: FieldDef[] = [
      {
        key: "email",
        label: "Email",
        altLabels: ["Email Address"],
        type: "text",
        required: true,
        description: "Contact email",
      },
    ];

    const result = await fillForm(page as any, fields, {
      email: "test@example.com",
    });

    expect(result.success).toBe(true);
    expect(result.filledFields).toContain("email");
    expect(fillLog[0].label).toBe("Email Address");
  });

  it("fails when required field value is missing", async () => {
    addField("First Name");
    const fields: FieldDef[] = [
      {
        key: "firstName",
        label: "First Name",
        type: "text",
        required: true,
        description: "First name",
      },
    ];

    const result = await fillForm(page as any, fields, {});

    expect(result.success).toBe(false);
    expect(result.failedFields).toEqual([
      "firstName (required but no value provided)",
    ]);
  });

  it("skips optional fields without failure when value is missing", async () => {
    addField("First Name");
    const fields: FieldDef[] = [
      {
        key: "firstName",
        label: "First Name",
        type: "text",
        required: true,
        description: "First name",
      },
      {
        key: "nickname",
        label: "Nickname",
        type: "text",
        required: false,
        description: "Optional nickname",
      },
    ];

    const result = await fillForm(page as any, fields, {
      firstName: "Alice",
    });

    expect(result.success).toBe(true);
    expect(result.filledFields).toEqual(["firstName"]);
    expect(result.failedFields).toEqual([]);
  });

  it("fails when label is not found on page", async () => {
    // Don't addField — label won't be found
    const fields: FieldDef[] = [
      {
        key: "firstName",
        label: "First Name",
        type: "text",
        required: false,
        description: "First name",
      },
    ];

    const result = await fillForm(page as any, fields, {
      firstName: "Alice",
    });

    expect(result.success).toBe(false);
    expect(result.failedFields).toContain("firstName");
  });

  it("handles select fields with selectOption", async () => {
    addField("Country");
    const fields: FieldDef[] = [
      {
        key: "country",
        label: "Country",
        type: "select",
        required: true,
        description: "Country",
        options: ["US", "UK", "CA"],
      },
    ];

    const result = await fillForm(page as any, fields, { country: "US" });

    expect(result.success).toBe(true);
    expect(fillLog).toEqual([
      { method: "selectOption", label: "Country", value: "US" },
    ]);
  });

  it("handles checkbox fields - check when unchecked", async () => {
    addField("Agree", { checked: false });
    const fields: FieldDef[] = [
      {
        key: "agree",
        label: "Agree",
        type: "checkbox",
        required: true,
        description: "Agreement",
      },
    ];

    const result = await fillForm(page as any, fields, { agree: "true" });

    expect(result.success).toBe(true);
    expect(fillLog).toEqual([
      { method: "check", label: "Agree", value: "true" },
    ]);
  });

  it("handles checkbox fields - uncheck when checked", async () => {
    addField("Agree", { checked: true });
    const fields: FieldDef[] = [
      {
        key: "agree",
        label: "Agree",
        type: "checkbox",
        required: true,
        description: "Agreement",
      },
    ];

    const result = await fillForm(page as any, fields, { agree: "false" });

    expect(result.success).toBe(true);
    expect(fillLog).toEqual([
      { method: "uncheck", label: "Agree", value: "false" },
    ]);
  });

  it("handles radio fields by checking the value label", async () => {
    addField("Platform");
    addField("iOS"); // the radio value label
    const fields: FieldDef[] = [
      {
        key: "platform",
        label: "Platform",
        type: "radio",
        required: true,
        description: "Target platform",
        options: ["iOS", "macOS"],
      },
    ];

    const result = await fillForm(page as any, fields, { platform: "iOS" });

    expect(result.success).toBe(true);
    expect(result.filledFields).toContain("platform");
  });

  it("provides diagnostics on failure via ariaSnapshot", async () => {
    const fields: FieldDef[] = [
      {
        key: "missing",
        label: "Missing Field",
        type: "text",
        required: false,
        description: "A field that does not exist on the page",
      },
    ];

    const result = await fillForm(page as any, fields, { missing: "value" });

    expect(result.success).toBe(false);
    expect(result.diagnostics).toBeDefined();
  });

  // ── readOnly tests ──

  it("skips readOnly fields and reports them in skippedReadOnly", async () => {
    addField("Name");
    const fields: FieldDef[] = [
      {
        key: "contactName",
        label: "Name",
        type: "text",
        required: false,
        readOnly: true,
        description: "Auto-filled name",
      },
      {
        key: "appName",
        label: "App Name",
        type: "text",
        required: true,
        description: "App name",
      },
    ];

    addField("App Name");

    const result = await fillForm(page as any, fields, {
      contactName: "Should Be Ignored",
      appName: "TestApp",
    });

    expect(result.success).toBe(true);
    expect(result.skippedReadOnly).toContain("contactName");
    expect(result.filledFields).toContain("appName");
    expect(result.filledFields).not.toContain("contactName");
    // The readOnly field should not have been filled
    expect(fillLog.some((e) => e.label === "Name")).toBe(false);
  });

  // ── dependsOn tests ──

  it("fills dependent field after root field", async () => {
    addField("User Type");
    addField("Purpose");
    const fields: FieldDef[] = [
      {
        key: "userType",
        label: "User Type",
        type: "select",
        required: true,
        options: ["Parents", "Individual"],
        description: "User type",
      },
      {
        key: "purpose",
        label: "Purpose",
        type: "textarea",
        required: true,
        dependsOn: { fieldKey: "userType" },
        description: "Purpose of app",
      },
    ];

    const result = await fillForm(page as any, fields, {
      userType: "Parents",
      purpose: "Parental controls",
    });

    expect(result.success).toBe(true);
    expect(result.filledFields).toContain("userType");
    expect(result.filledFields).toContain("purpose");
  });

  it("skips dependent field when parent value doesn't match constraint", async () => {
    addField("User Type");
    addField("Parental Gate");
    const fields: FieldDef[] = [
      {
        key: "userType",
        label: "User Type",
        type: "select",
        required: true,
        options: ["Parents", "Individual"],
        description: "User type",
      },
      {
        key: "parentalGate",
        label: "Parental Gate",
        type: "textarea",
        required: false,
        dependsOn: { fieldKey: "userType", values: ["Parents"] },
        description: "Parental gate desc",
      },
    ];

    const result = await fillForm(page as any, fields, {
      userType: "Individual",
      parentalGate: "Some gate info",
    });

    expect(result.success).toBe(true);
    expect(result.skippedDependency).toContain("parentalGate");
    expect(result.filledFields).not.toContain("parentalGate");
  });

  it("skips dependent field when parent key not in values", async () => {
    addField("Purpose");
    const fields: FieldDef[] = [
      {
        key: "userType",
        label: "User Type",
        type: "select",
        required: true,
        options: ["Parents", "Individual"],
        description: "User type",
      },
      {
        key: "purpose",
        label: "Purpose",
        type: "textarea",
        required: false,
        dependsOn: { fieldKey: "userType" },
        description: "Purpose of app",
      },
    ];

    // Don't provide userType — dependent should be skipped
    const result = await fillForm(page as any, fields, {
      purpose: "Some purpose",
    });

    expect(result.success).toBe(false); // userType required but missing
    expect(result.skippedDependency).toContain("purpose");
  });

  // ── formName fallback tests ──

  it("falls back to formName when label is not found", async () => {
    // Don't register by label, only by formName
    addField("__formName__appName", { formName: "appName" });
    // Remove the label entry from labelMap to simulate label-not-found
    const { page: p, fillLog: fl, addField: af, labelMap } = createMockPage();
    // Register only via formName
    af("__unused_label__", { formName: "myField" });
    // Remove the label mapping so getByLabel won't find it
    labelMap.delete("__unused_label__");

    const fields: FieldDef[] = [
      {
        key: "myField",
        label: "Non-Existent Label",
        type: "text",
        required: true,
        formName: "myField",
        description: "A field only accessible by name",
      },
    ];

    const result = await fillForm(p as any, fields, {
      myField: "test value",
    });

    expect(result.success).toBe(true);
    expect(result.filledFields).toContain("myField");
  });

  // ── FillResult always has skippedReadOnly and skippedDependency ──

  it("returns skippedReadOnly and skippedDependency arrays even for flat forms", async () => {
    addField("First Name");
    const fields: FieldDef[] = [
      {
        key: "firstName",
        label: "First Name",
        type: "text",
        required: true,
        description: "First name",
      },
    ];

    const result = await fillForm(page as any, fields, {
      firstName: "Alice",
    });

    expect(result.skippedReadOnly).toEqual([]);
    expect(result.skippedDependency).toEqual([]);
  });
});

// ── Per-form coverage (auto-covers new standalone forms) ──

describe.each(standaloneForms)(
  "Form fill: $id ($name)",
  (form) => {
    it("fills all required non-readOnly, non-dependent fields with SAMPLE_VALUES", async () => {
      const { page, fillLog, addField } = createMockPage();

      // Register all primary labels, altLabels, and formNames
      for (const field of form.fields) {
        if (field.readOnly) continue;
        addField(field.label, { formName: field.formName });
        if (field.altLabels) {
          for (const alt of field.altLabels) {
            addField(alt);
          }
        }
      }

      // Build values from SAMPLE_VALUES — must cover all required non-readOnly keys
      const values: Record<string, string> = {};
      const missingKeys: string[] = [];
      for (const field of form.fields) {
        if (field.readOnly) continue;
        if (SAMPLE_VALUES[field.key] !== undefined) {
          values[field.key] = SAMPLE_VALUES[field.key];
        } else if (field.required && !field.dependsOn) {
          missingKeys.push(field.key);
        }
      }

      // Fail fast if SAMPLE_VALUES is missing a key (forces fixture update)
      expect(
        missingKeys,
        `SAMPLE_VALUES is missing keys for form "${form.id}": ${missingKeys.join(", ")}. ` +
          `Update tests/helpers/fixtures.ts.`,
      ).toEqual([]);

      const result = await fillForm(page as any, form.fields, values);

      // readOnly fields should be skipped
      const readOnlyKeys = form.fields
        .filter((f) => f.readOnly)
        .map((f) => f.key);
      for (const key of readOnlyKeys) {
        expect(result.skippedReadOnly).toContain(key);
      }

      // Root required fields should be filled
      for (const field of form.fields) {
        if (field.required && !field.readOnly && !field.dependsOn) {
          expect(
            result.filledFields,
            `Expected "${field.key}" to be filled for form "${form.id}"`,
          ).toContain(field.key);
        }
      }
    });
  },
);
