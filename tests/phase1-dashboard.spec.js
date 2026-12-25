const { test, expect } = require("@playwright/test");

const sizes = [
  { name: "375px mobile", width: 375, height: 812 },
  { name: "390px mobile", width: 390, height: 844 },
  { name: "desktop", width: 1440, height: 1000 },
];

for (const size of sizes) {
  test(`layout has no horizontal overflow at ${size.name}`, async ({ page }) => {
    await page.setViewportSize({ width: size.width, height: size.height });
    await page.goto("/");
    await expect(page.locator(".premium-hero")).toBeVisible();
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(dimensions.content, `document overflowed at ${size.width}px`).toBeLessThanOrEqual(dimensions.viewport);
  });
}

test("sidebar navigation updates active state and browser history", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await page.getByRole("link", { name: /AI সহকারী/ }).click();
  await expect(page).toHaveURL(/#ai-assistant$/);
  await expect(page.getByRole("link", { name: /AI সহকারী/ })).toHaveAttribute("aria-current", "page");
  await page.goBack();
  await expect(page).toHaveURL(/#dashboard$/);
  await expect(page.getByRole("link", { name: /ড্যাশবোর্ড/ })).toHaveAttribute("aria-current", "page");
  await page.goForward();
  await expect(page.getByRole("link", { name: /AI সহকারী/ })).toHaveAttribute("aria-current", "page");
});

test("mobile drawer opens, traps focus, and closes with Escape restoring focus", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const menu = page.locator("#menu-toggle");
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#sidebar-backdrop")).toBeVisible();
  const navLinks = page.locator("#sidebar .nav-link");
  await expect(page.locator("#sidebar .brand")).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(page.locator("#sidebar [data-page='settings']")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await expect(menu).toBeFocused();
  await expect(page.locator("#sidebar-backdrop")).toBeHidden();
});

test("mobile drawer closes after navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "মেনু খুলুন" }).click();
  await page.locator("#sidebar [data-page='documents']").click();
  await expect(page).toHaveURL(/#documents$/);
  await expect(page.locator("#menu-toggle")).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#sidebar-backdrop")).toBeHidden();
});

test("theme persists after reload and updates accessible state", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  const theme = page.locator("#theme-toggle");
  await theme.click();
  await expect(page.locator("body")).toHaveClass(/dark/);
  await expect(theme).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(page.locator("body")).toHaveClass(/dark/);
  await expect(theme).toHaveAttribute("aria-pressed", "true");
  await theme.click();
  await page.reload();
  await expect(page.locator("body")).not.toHaveClass(/dark/);
  await expect(theme).toHaveAttribute("aria-pressed", "false");
});

test("keyboard focus indicators are available for interactive controls", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await page.keyboard.press("Tab");
  const outline = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
  expect(outline).not.toBe("none");
});

test("reduced-motion preference disables decorative motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const motion = await page.locator(".hero-core").evaluate(element => ({
    duration: getComputedStyle(element).animationDuration,
    transition: getComputedStyle(document.querySelector(".hero-cta")).transitionDuration,
  }));
  expect(motion.duration).toBe("0s");
  expect(motion.transition).toBe("0s");
});

test("closed mobile sidebar is removed from keyboard interaction", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const sidebar = page.locator("#sidebar");
  const menu = page.locator("#menu-toggle");
  await expect(sidebar).toHaveJSProperty("inert", true);
  await menu.focus();
  await page.keyboard.press("Tab");
  await expect(sidebar.locator(".brand")).not.toBeFocused();
  await menu.click();
  await expect(sidebar).toHaveJSProperty("inert", false);
  await page.keyboard.press("Escape");
  await expect(sidebar).toHaveJSProperty("inert", true);
});

test("dashboard loads without third-party network dependencies", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const externalRequests = await page.evaluate(() =>
    performance.getEntriesByType("resource")
      .map(entry => new URL(entry.name, location.href).origin)
      .filter(origin => origin !== location.origin)
  );
  expect(externalRequests).toEqual([]);
});

test("document workspace renders Unicode Bengali editor and all document types", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/#new-document");
  await expect(page.getByRole("heading", { name: "বাংলা নথি প্রস্তুতি" })).toBeVisible();
  await expect(page.locator("#draft-editor")).toContainText("অভিযোগ রেজিস্টার");
  await expect(page.locator("[data-template]")).toHaveCount(6);
  await expect(page.locator("#draft-ai")).toBeDisabled();
});

test("template selection and reset update editor contents and accessible state", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#new-document");
  const fir = page.locator("[data-template='FIR']");
  await fir.click();
  await expect(fir).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#draft-title")).toHaveValue("FIR — খসড়া");
  await expect(page.locator("#draft-editor")).toHaveValue(/FIR — প্রাথমিক খসড়া কাঠামো/);
  await page.locator("#draft-editor").fill("পরীক্ষামূলক Unicode লেখা: বাংলা যুক্তাক্ষর ক্ষ, জ্ঞ, শ্র।");
  await page.locator("#draft-reset").click();
  await expect(page.locator("#draft-editor")).toHaveValue(/FIR — প্রাথমিক খসড়া কাঠামো/);
  await expect(page.locator("#draft-count")).toContainText("শব্দ:");
});

test("document workspace has no horizontal overflow at 375px", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/#new-document");
  const dimensions = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
});

test("explicit local save, restore and delete work without auto-saving", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#new-document");
  await page.evaluate(() => localStorage.clear());
  const editor = page.locator("#draft-editor");
  await editor.fill("গোপনীয়তা যাচাই: বাংলা Unicode খসড়া");
  await expect(page.locator("#draft-save")).toBeVisible();
  await page.locator("#draft-save").click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("bd-legal-ai-local-draft-v1"))).toContain("গোপনীয়তা যাচাই");
  await editor.fill("পরিবর্তিত অস্থায়ী লেখা");
  await page.locator("#draft-load").click();
  await expect(editor).toHaveValue("গোপনীয়তা যাচাই: বাংলা Unicode খসড়া");
  await page.locator("#draft-delete").click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("bd-legal-ai-local-draft-v1"))).toBeNull();
});

test("workspace TXT export creates a UTF-8 text download", async ({ page }) => {
  await page.goto("/#new-document");
  await page.locator("#draft-title").fill("বাংলা খসড়া");
  await page.locator("#draft-editor").fill("বাংলা Unicode যুক্তাক্ষর ক্ষ, জ্ঞ, শ্র");
  const downloadPromise = page.waitForEvent("download");
  await page.locator("#draft-export").click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("বাংলা খসড়া.txt");
});

test("workspace local draft controls remain usable at 375px", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/#new-document");
  for (const id of ["draft-save", "draft-load", "draft-delete", "draft-export"]) {
    await expect(page.locator("#"+id)).toBeVisible();
    await expect(page.locator("#"+id)).toBeEnabled();
  }
  const dimensions = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
});

function makeStoredDocxFixture(xml) {
  const encoder = new TextEncoder();
  const name = encoder.encode("word/document.xml");
  const data = encoder.encode(xml);
  const local = new Uint8Array(30 + name.length + data.length);
  const lv = new DataView(local.buffer);
  lv.setUint32(0, 0x04034b50, true); lv.setUint16(4, 20, true);
  lv.setUint16(26, name.length, true); lv.setUint32(18, data.length, true); lv.setUint32(22, data.length, true);
  local.set(name, 30); local.set(data, 30 + name.length);
  const central = new Uint8Array(46 + name.length); const cv = new DataView(central.buffer);
  cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true);
  cv.setUint32(20, data.length, true); cv.setUint32(24, data.length, true); cv.setUint16(28, name.length, true);
  central.set(name, 46);
  const end = new Uint8Array(22); const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, 1, true); ev.setUint16(10, 1, true);
  ev.setUint32(12, central.length, true); ev.setUint32(16, local.length, true);
  return Buffer.concat([Buffer.from(local), Buffer.from(central), Buffer.from(end)]);
}

test("TXT import preserves Bengali UTF-8 content locally", async ({ page }) => {
  await page.goto("/#new-document");
  await page.locator("#document-import").setInputFiles({ name: "বাংলা-নথি.txt", mimeType: "text/plain", buffer: Buffer.from("বাংলা Unicode: ক্ষ, জ্ঞ, শ্র", "utf8") });
  await page.locator("#document-import-btn").click();
  await expect(page.locator("#draft-editor")).toHaveValue("বাংলা Unicode: ক্ষ, জ্ঞ, শ্র");
  await expect(page.locator("#draft-title")).toHaveValue("বাংলা-নথি");
  await expect(page.locator("#import-status")).toContainText("Import সম্পন্ন");
});

test("DOCX import preserves paragraph breaks and Bengali Unicode", async ({ page }) => {
  await page.goto("/#new-document");
  const xml = '<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>মামলার বিবরণ</w:t></w:r></w:p><w:p><w:r><w:t>প্রথম অনুচ্ছেদ</w:t></w:r></w:p><w:tbl><w:tr><w:tc><w:p><w:r><w:t>তারিখ</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>বিবরণ</w:t></w:r></w:p></w:tc></w:tr><w:tr><w:tc><w:p><w:r><w:t>২৫/১২/২০২৬</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>ঘটনার নোট</w:t></w:r></w:p></w:tc></w:tr></w:tbl><w:p><w:r><w:t>দ্বিতীয় অনুচ্ছেদ</w:t></w:r></w:p></w:body></w:document>';
  await page.locator("#document-import").setInputFiles({ name: "case.docx", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", buffer: makeStoredDocxFixture(xml) });
  await page.locator("#document-import-btn").click();
  await expect(page.locator("#draft-editor")).toHaveValue("# মামলার বিবরণ\n\nপ্রথম অনুচ্ছেদ\n\n| তারিখ | বিবরণ |\n| ২৫/১২/২০২৬ | ঘটনার নোট |\n\nদ্বিতীয় অনুচ্ছেদ");
});

test("PDF text import keeps UTF-16 Bengali text and rejects scanned or unsupported PDFs", async ({ page }) => {
  await page.goto("/#new-document");
  const pdf = "%PDF-1.4\n1 0 obj << /Length 48 >> stream\nBT <FEFF09AC09BE098209B209BE> Tj ET\nendstream\nendobj\n%%EOF";
  await page.locator("#document-import").setInputFiles({ name: "unicode.pdf", mimeType: "application/pdf", buffer: Buffer.from(pdf, "latin1") });
  await page.locator("#document-import-btn").click();
  await expect(page.locator("#draft-editor")).toHaveValue("বাংলা");
  await page.locator("#document-import").setInputFiles({ name: "scan.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\n%%EOF") });
  await page.locator("#document-import-btn").click();
  await expect(page.locator("#import-status")).toContainText(/scanned|unsupported/i);
});

test("import validates empty, unsupported and oversized files", async ({ page }) => {
  await page.goto("/#new-document");
  await page.locator("#document-import").setInputFiles({ name: "empty.txt", mimeType: "text/plain", buffer: Buffer.alloc(0) });
  await page.locator("#document-import-btn").click();
  await expect(page.locator("#import-status")).toContainText("খালি");
  await page.locator("#document-import").setInputFiles({ name: "image.png", mimeType: "image/png", buffer: Buffer.from("not-an-image") });
  await page.locator("#document-import-btn").click();
  await expect(page.locator("#import-status")).toContainText("শুধু PDF");
  await page.locator("#document-import").setInputFiles({ name: "large.txt", mimeType: "text/plain", buffer: Buffer.alloc(10 * 1024 * 1024 + 1, 65) });
  await page.locator("#document-import-btn").click();
  await expect(page.locator("#import-status")).toContainText("10 MB");
});

test("structured legal template library keeps all six document categories available", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/#new-document");
  for (const label of ["CR নথি", "GR নথি", "FIR", "CD / Case Diary", "আবেদন", "অন্যান্য নথি"]) {
    await expect(page.locator("[data-template]").filter({ hasText: label })).toBeVisible();
  }
  await page.locator("[data-template='CD / Case Diary']").click();
  await expect(page.locator("#draft-editor")).toHaveValue(/তদন্ত কার্যক্রমের নোট/);
  const dimensions = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
});
