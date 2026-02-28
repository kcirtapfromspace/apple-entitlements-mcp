import { Page } from "playwright";
import { FieldDef } from "./catalog/types.js";

export interface FillResult {
  success: boolean;
  filledFields: string[];
  failedFields: string[];
  skippedReadOnly: string[];
  skippedDependency: string[];
  diagnostics?: string;
}

const MAX_ROUNDS = 3;

async function tryFillField(
  page: Page,
  field: FieldDef,
  value: string
): Promise<boolean> {
  const allLabels = [field.label, ...(field.altLabels ?? [])];

  for (const label of allLabels) {
    try {
      const locator = page.getByLabel(label, { exact: false });
      const count = await locator.count();
      if (count === 0) continue;

      const element = locator.first();
      const isVisible = await element.isVisible().catch(() => false);
      if (!isVisible) continue;

      switch (field.type) {
        case "text":
          await element.fill(value);
          return true;

        case "textarea":
          await element.fill(value);
          return true;

        case "select":
          await element.selectOption(value);
          return true;

        case "checkbox": {
          const checked = await element.isChecked();
          if (value === "true" && !checked) await element.check();
          else if (value === "false" && checked) await element.uncheck();
          return true;
        }

        case "radio":
          await page
            .getByLabel(value, { exact: false })
            .first()
            .check();
          return true;
      }
    } catch {
      // Try next label
      continue;
    }
  }

  // Fallback: try by HTML name attribute
  if (field.formName) {
    try {
      const locator = page.locator(`[name="${field.formName}"]`);
      const count = await locator.count();
      if (count === 0) return false;

      const element = locator.first();
      const isVisible = await element.isVisible().catch(() => false);
      if (!isVisible) return false;

      switch (field.type) {
        case "text":
        case "textarea":
          await element.fill(value);
          return true;

        case "select":
          await element.selectOption(value);
          return true;

        case "checkbox": {
          const checked = await element.isChecked();
          if (value === "true" && !checked) await element.check();
          else if (value === "false" && checked) await element.uncheck();
          return true;
        }

        case "radio":
          await element.check();
          return true;
      }
    } catch {
      return false;
    }
  }

  return false;
}

export async function fillForm(
  page: Page,
  fields: FieldDef[],
  values: Record<string, string>
): Promise<FillResult> {
  const filledFields: string[] = [];
  const failedFields: string[] = [];
  const skippedReadOnly: string[] = [];
  const skippedDependency: string[] = [];

  // Separate read-only fields
  const readOnlyFields = fields.filter((f) => f.readOnly);
  const fillableFields = fields.filter((f) => !f.readOnly);

  for (const field of readOnlyFields) {
    skippedReadOnly.push(field.key);
  }

  // Check if any fields have dependsOn — if not, single pass (backward compat)
  const hasDependencies = fillableFields.some((f) => f.dependsOn);

  if (!hasDependencies) {
    // Simple single-pass fill (no dependencies)
    for (const field of fillableFields) {
      const value = values[field.key];
      if (value === undefined) {
        if (field.required) {
          failedFields.push(`${field.key} (required but no value provided)`);
        }
        continue;
      }

      const filled = await tryFillField(page, field, value);
      if (filled) {
        filledFields.push(field.key);
      } else {
        failedFields.push(field.key);
      }
    }
  } else {
    // Multi-round fill with dependency resolution
    const rootFields = fillableFields.filter((f) => !f.dependsOn);
    const dependentFields = fillableFields.filter((f) => f.dependsOn);
    const filledSet = new Set<string>();
    const filledValues = new Map<string, string>();

    // Round 1: Fill root fields
    for (const field of rootFields) {
      const value = values[field.key];
      if (value === undefined) {
        if (field.required) {
          failedFields.push(`${field.key} (required but no value provided)`);
        }
        continue;
      }

      const filled = await tryFillField(page, field, value);
      if (filled) {
        filledFields.push(field.key);
        filledSet.add(field.key);
        filledValues.set(field.key, value);
      } else {
        failedFields.push(field.key);
      }
    }

    // Wait for DOM to reveal conditional fields
    await page.waitForTimeout(1000);

    // Rounds 2+: Fill dependent fields
    const pendingDeps = [...dependentFields];
    for (let round = 1; round < MAX_ROUNDS && pendingDeps.length > 0; round++) {
      const stillPending: FieldDef[] = [];

      for (const field of pendingDeps) {
        const dep = field.dependsOn!;
        const parentFilled = filledSet.has(dep.fieldKey);

        if (!parentFilled) {
          // Parent not filled — check if parent value was provided but we just couldn't fill it
          if (values[dep.fieldKey] === undefined) {
            skippedDependency.push(field.key);
            continue;
          }
          // Parent value provided but not yet filled — try next round
          stillPending.push(field);
          continue;
        }

        // Parent filled — check value constraint
        if (dep.values) {
          const parentValue = filledValues.get(dep.fieldKey);
          if (parentValue && !dep.values.includes(parentValue)) {
            skippedDependency.push(field.key);
            continue;
          }
        }

        const value = values[field.key];
        if (value === undefined) {
          if (field.required) {
            failedFields.push(`${field.key} (required but no value provided)`);
          }
          continue;
        }

        const filled = await tryFillField(page, field, value);
        if (filled) {
          filledFields.push(field.key);
          filledSet.add(field.key);
          filledValues.set(field.key, value);
        } else {
          failedFields.push(field.key);
        }
      }

      if (stillPending.length > 0 && round < MAX_ROUNDS - 1) {
        await page.waitForTimeout(500);
      }

      pendingDeps.length = 0;
      pendingDeps.push(...stillPending);
    }

    // Any remaining pending deps
    for (const field of pendingDeps) {
      skippedDependency.push(field.key);
    }
  }

  if (failedFields.length > 0) {
    const snapshot = await getAccessibilitySnapshot(page);
    return {
      success: false,
      filledFields,
      failedFields,
      skippedReadOnly,
      skippedDependency,
      diagnostics: snapshot,
    };
  }

  return { success: true, filledFields, failedFields, skippedReadOnly, skippedDependency };
}

async function getAccessibilitySnapshot(page: Page): Promise<string> {
  try {
    const snapshot = await page.locator("body").ariaSnapshot();
    return snapshot.slice(0, 5000);
  } catch {
    // Fallback: collect visible labels and inputs
    try {
      const info = await page.evaluate(() => {
        const labels = Array.from(document.querySelectorAll("label"));
        const inputs = Array.from(
          document.querySelectorAll("input, textarea, select")
        );
        return {
          labels: labels.map((l) => ({
            text: l.textContent?.trim(),
            for: l.getAttribute("for"),
          })),
          inputs: inputs.map((i) => ({
            tag: i.tagName,
            type: (i as HTMLInputElement).type,
            name: (i as HTMLInputElement).name,
            id: i.id,
            placeholder: (i as HTMLInputElement).placeholder,
          })),
        };
      });
      return JSON.stringify(info, null, 2).slice(0, 5000);
    } catch {
      return "Unable to capture page diagnostics";
    }
  }
}
