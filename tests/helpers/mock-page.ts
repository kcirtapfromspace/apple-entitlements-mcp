import { vi } from "vitest";

interface MockLocator {
  count: ReturnType<typeof vi.fn>;
  first: ReturnType<typeof vi.fn>;
  isVisible: ReturnType<typeof vi.fn>;
  fill: ReturnType<typeof vi.fn>;
  selectOption: ReturnType<typeof vi.fn>;
  isChecked: ReturnType<typeof vi.fn>;
  check: ReturnType<typeof vi.fn>;
  uncheck: ReturnType<typeof vi.fn>;
  click: ReturnType<typeof vi.fn>;
  ariaSnapshot: ReturnType<typeof vi.fn>;
}

export interface FillLogEntry {
  method: string;
  label: string;
  value: string;
}

function createEmptyLocator(): MockLocator {
  const loc: MockLocator = {
    count: vi.fn().mockResolvedValue(0),
    first: vi.fn(),
    isVisible: vi.fn().mockResolvedValue(false),
    fill: vi.fn().mockResolvedValue(undefined),
    selectOption: vi.fn().mockResolvedValue(undefined),
    isChecked: vi.fn().mockResolvedValue(false),
    check: vi.fn().mockResolvedValue(undefined),
    uncheck: vi.fn().mockResolvedValue(undefined),
    click: vi.fn().mockResolvedValue(undefined),
    ariaSnapshot: vi.fn().mockResolvedValue(""),
  };
  loc.first.mockReturnValue(loc);
  return loc;
}

/**
 * Creates a mock Playwright Page with a virtual label->field map.
 *
 * Usage:
 *   const { page, fillLog, addField } = createMockPage();
 *   addField("First Name");                      // text field
 *   addField("Country", { checked: false });      // checkbox
 *   addField("Field", { formName: "fieldName" }); // also accessible by [name="fieldName"]
 *   // pass `page` to fillForm(), then assert on fillLog
 */
export function createMockPage() {
  const fillLog: FillLogEntry[] = [];
  const labelMap = new Map<string, MockLocator>();
  const nameMap = new Map<string, MockLocator>();

  function addField(
    label: string,
    opts: { visible?: boolean; checked?: boolean; formName?: string } = {},
  ) {
    const loc: MockLocator = {
      count: vi.fn().mockResolvedValue(1),
      first: vi.fn(),
      isVisible: vi.fn().mockResolvedValue(opts.visible !== false),
      fill: vi.fn().mockImplementation(async (v: string) => {
        fillLog.push({ method: "fill", label, value: v });
      }),
      selectOption: vi.fn().mockImplementation(async (v: string) => {
        fillLog.push({ method: "selectOption", label, value: v });
      }),
      isChecked: vi.fn().mockResolvedValue(opts.checked ?? false),
      check: vi.fn().mockImplementation(async () => {
        fillLog.push({ method: "check", label, value: "true" });
      }),
      uncheck: vi.fn().mockImplementation(async () => {
        fillLog.push({ method: "uncheck", label, value: "false" });
      }),
      click: vi.fn().mockResolvedValue(undefined),
      ariaSnapshot: vi.fn().mockResolvedValue("mock aria snapshot"),
    };
    loc.first.mockReturnValue(loc);
    labelMap.set(label, loc);

    if (opts.formName) {
      nameMap.set(opts.formName, loc);
    }
  }

  // Body locator for diagnostics (ariaSnapshot)
  const bodyLocator = createEmptyLocator();
  bodyLocator.ariaSnapshot.mockResolvedValue("mock aria snapshot");
  bodyLocator.count.mockResolvedValue(1);
  bodyLocator.isVisible.mockResolvedValue(true);

  let currentUrl = "https://developer.apple.com/contact/request/test";

  const page = {
    getByLabel: vi.fn().mockImplementation((label: string) => {
      return labelMap.get(label) ?? createEmptyLocator();
    }),
    getByRole: vi.fn().mockImplementation(() => createEmptyLocator()),
    getByText: vi.fn().mockImplementation(() => createEmptyLocator()),
    getByPlaceholder: vi.fn().mockImplementation(() => createEmptyLocator()),
    locator: vi.fn().mockImplementation((selector: string) => {
      if (selector === "body") return bodyLocator;

      // Support [name="..."] selector pattern for formName fallback
      const nameMatch = selector.match(/^\[name="(.+)"\]$/);
      if (nameMatch) {
        const name = nameMatch[1];
        return nameMap.get(name) ?? createEmptyLocator();
      }

      return createEmptyLocator();
    }),
    evaluate: vi.fn().mockResolvedValue({ labels: [], inputs: [] }),
    goto: vi.fn().mockResolvedValue(undefined),
    waitForTimeout: vi.fn().mockResolvedValue(undefined),
    url: vi.fn().mockImplementation(() => currentUrl),
  };

  function setUrl(url: string) {
    currentUrl = url;
  }

  return { page, fillLog, addField, setUrl, labelMap, nameMap, createEmptyLocator };
}
