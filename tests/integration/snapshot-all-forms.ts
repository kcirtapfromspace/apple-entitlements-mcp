#!/usr/bin/env npx tsx
/**
 * Captures detailed aria snapshots of all standalone forms,
 * including any select/radio options and their labels.
 */

import { chromium, Page } from "playwright";
import { join } from "path";
import { homedir } from "os";
import { standaloneForms } from "../../src/catalog/standalone-forms.js";

const PROFILE_DIR = join(homedir(), ".apple-entitlements-mcp", "browser-profile");

async function captureFormDetails(page: Page, formId: string, url: string) {
  console.log(`\n${"=".repeat(80)}`);
  console.log(`FORM: ${formId}`);
  console.log(`URL: ${url}`);
  console.log("=".repeat(80));

  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 15000 });
  await page.waitForTimeout(3000);

  const currentUrl = page.url();
  if (currentUrl.includes("idmsa.apple.com") || currentUrl.includes("appleid.apple.com")) {
    console.log("LOGIN REDIRECT — waiting for sign-in...");
    for (let i = 0; i < 60; i++) {
      await page.waitForTimeout(2000);
      if (!page.url().includes("idmsa.apple.com") && !page.url().includes("appleid.apple.com")) {
        console.log("Signed in, re-navigating...");
        await page.goto(url, { waitUntil: "domcontentloaded", timeout: 15000 });
        await page.waitForTimeout(3000);
        break;
      }
    }
  }

  // Full aria snapshot
  console.log("\n--- ARIA SNAPSHOT ---\n");
  try {
    const snapshot = await page.locator("main").ariaSnapshot();
    console.log(snapshot);
  } catch {
    console.log("(main element not found, using body)");
    const snapshot = await page.locator("body").ariaSnapshot();
    console.log(snapshot.slice(0, 8000));
  }

  // Enumerate all form elements
  console.log("\n--- ALL FORM ELEMENTS ---\n");
  const formElements = await page.evaluate(() => {
    const elements: any[] = [];

    // All inputs, textareas, selects
    document.querySelectorAll("input, textarea, select").forEach((el) => {
      const input = el as HTMLInputElement;
      const entry: any = {
        tag: el.tagName.toLowerCase(),
        type: input.type || "n/a",
        name: input.name,
        id: el.id,
        value: input.value?.slice(0, 100),
        placeholder: input.placeholder,
        required: input.required,
        disabled: input.disabled,
        readOnly: (input as any).readOnly,
        ariaLabel: el.getAttribute("aria-label"),
        visible: el.getBoundingClientRect().height > 0,
      };

      // Find associated label
      const labelEl = el.id
        ? document.querySelector(`label[for="${el.id}"]`)
        : el.closest("label");
      if (labelEl) {
        entry.labelText = labelEl.textContent?.trim().slice(0, 100);
      }

      // For selects, get options
      if (el.tagName === "SELECT") {
        const select = el as HTMLSelectElement;
        entry.options = Array.from(select.options).map(o => ({
          value: o.value,
          text: o.text.trim(),
          selected: o.selected,
        }));
      }

      // For radio/checkbox groups
      if (input.type === "radio" || input.type === "checkbox") {
        entry.checked = input.checked;
      }

      elements.push(entry);
    });

    return elements;
  });

  for (const el of formElements) {
    if (!el.visible) continue;
    const label = el.labelText || el.ariaLabel || el.placeholder || "(no label)";
    let line = `  ${el.tag}[type=${el.type}] name="${el.name}" label="${label}"`;
    if (el.value) line += ` value="${el.value}"`;
    if (el.disabled) line += " [DISABLED]";
    if (el.readOnly) line += " [READONLY]";
    if (el.required) line += " [REQUIRED]";
    if (el.options) {
      line += `\n    OPTIONS: ${el.options.map((o: any) => `"${o.value}"="${o.text}"${o.selected ? " [SELECTED]" : ""}`).join(", ")}`;
    }
    if (el.checked !== undefined) line += el.checked ? " [CHECKED]" : " [unchecked]";
    console.log(line);
  }

  // Look for conditional/hidden sections
  console.log("\n--- HIDDEN ELEMENTS (may appear conditionally) ---\n");
  const hiddenElements = await page.evaluate(() => {
    const hidden: any[] = [];
    document.querySelectorAll("input, textarea, select").forEach((el) => {
      const input = el as HTMLInputElement;
      const rect = el.getBoundingClientRect();
      if (rect.height === 0 || getComputedStyle(el).display === "none") {
        const labelEl = el.id
          ? document.querySelector(`label[for="${el.id}"]`)
          : el.closest("label");
        hidden.push({
          tag: el.tagName.toLowerCase(),
          type: input.type || "n/a",
          name: input.name,
          id: el.id,
          labelText: labelEl?.textContent?.trim().slice(0, 100),
          ariaLabel: el.getAttribute("aria-label"),
        });
      }
    });
    return hidden;
  });

  if (hiddenElements.length === 0) {
    console.log("  (none found)");
  } else {
    for (const el of hiddenElements) {
      const label = el.labelText || el.ariaLabel || "(no label)";
      console.log(`  ${el.tag}[type=${el.type}] name="${el.name}" label="${label}" id="${el.id}"`);
    }
  }

  // Now try clicking each select/dropdown to see if it reveals more fields
  console.log("\n--- SELECT OPTION DISCOVERY ---\n");
  const selects = await page.locator("select").all();
  for (const select of selects) {
    const isVisible = await select.isVisible().catch(() => false);
    if (!isVisible) continue;

    const name = await select.getAttribute("name") ?? "unknown";
    const options = await select.locator("option").allTextContents();
    console.log(`  Select "${name}": ${options.map(o => `"${o.trim()}"`).join(", ")}`);

    // Try each option to see if it reveals conditional fields
    for (const option of options) {
      const trimmed = option.trim();
      if (!trimmed || trimmed === "Choose" || trimmed === "Select" || trimmed === "--") continue;

      try {
        await select.selectOption({ label: trimmed });
        await page.waitForTimeout(500);

        // Check for newly visible elements
        const newVisibleCount = await page.evaluate(() => {
          return document.querySelectorAll("input:not([type=hidden]), textarea, select").length;
        });
        console.log(`    After selecting "${trimmed}": ${newVisibleCount} form elements visible`);
      } catch {
        // skip
      }
    }
  }
}

async function main() {
  console.log("=== Snapshot All Standalone Forms ===\n");

  const context = await chromium.launchPersistentContext(PROFILE_DIR, {
    headless: false,
    viewport: { width: 1280, height: 900 },
    userAgent:
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  });

  const page = context.pages()[0] ?? await context.newPage();

  for (const form of standaloneForms) {
    await captureFormDetails(page, form.id, form.url!);
  }

  await context.close();
  console.log("\n=== Done ===");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
