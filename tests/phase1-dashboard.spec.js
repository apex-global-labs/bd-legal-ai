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
