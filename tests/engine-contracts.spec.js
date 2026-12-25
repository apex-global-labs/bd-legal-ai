const { test, expect } = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");

async function loadEngine(page, file) {
  await page.addScriptTag({ content: fs.readFileSync(path.join(__dirname, "..", "js", "engines", file), "utf8") });
}

test("structured report validates source references and exact table column counts", async ({ page }) => {
  await page.goto("/");
  await loadEngine(page, "report-schema.js");
  await loadEngine(page, "report-validator.js");
  const valid = await page.evaluate(() => BDLegalAIReportValidator.validateReport({
    title: "মামলার প্রতিবেদন",
    language: "bn-BD",
    documentType: "FIR",
    sections: [{ id: "summary", heading: "সারাংশ", body: "পরীক্ষিত তথ্য", sourceRefs: ["source-1"] }],
    tables: [{ id: "timeline", title: "ঘটনাক্রম", columns: [{ key: "date", label: "তারিখ" }, { key: "event", label: "ঘটনা" }], rows: [["২৫/১২/২০২৬", "নথিভুক্ত ঘটনা"]] }],
    claims: [{ text: "উৎসে নথিভুক্ত তথ্য", sourceRefs: ["source-1"] }],
    sources: [{ id: "source-1", name: "নথি.pdf", pageNumber: 2, kind: "pdf" }]
  }));
  expect(valid.valid).toBe(true);
  expect(valid.errors).toEqual([]);
  const invalid = await page.evaluate(() => BDLegalAIReportValidator.validateReport({
    title: "ত্রুটিপূর্ণ রিপোর্ট",
    language: "bn-BD",
    tables: [{ id: "bad-table", columns: [{ key: "a", label: "A" }, { key: "b", label: "B" }], rows: [["only-one-cell"]] }],
    claims: [{ text: "উৎসহীন দাবি", sourceRefs: ["missing-source"] }],
    sources: []
  }));
  expect(invalid.valid).toBe(false);
  expect(invalid.errors.map(error => error.code)).toContain("TABLE_ROW_WIDTH_MISMATCH");
  expect(invalid.errors.map(error => error.code)).toContain("CLAIM_SOURCE_UNKNOWN");
});

test("AI provider router blocks cloud legal-data transmission without explicit consent", async ({ page }) => {
  await page.goto("/");
  await loadEngine(page, "provider-router.js");
  const outcome = await page.evaluate(async () => {
    const router = BDLegalAIProviderRouter.createProviderRouter({
      gemini: { generate: async () => ({ content: "draft", model: "mock-gemini" }) }
    });
    try {
      await router.generate({ provider: "gemini", instruction: "রিপোর্ট তৈরি", context: { facts: "sensitive" }, cloudConsent: false });
      return "unexpected-success";
    } catch (error) {
      return error.message;
    }
  });
  expect(outcome).toContain("Explicit user consent");
});

test("AI provider router accepts only configured adapters and reports provider metadata", async ({ page }) => {
  await page.goto("/");
  await loadEngine(page, "provider-router.js");
  const result = await page.evaluate(async () => {
    const router = BDLegalAIProviderRouter.createProviderRouter({
      local: { generate: async ({ instruction }) => ({ content: "খসড়া: " + instruction, sourceRefs: ["s1"], model: "mock-local" }) }
    });
    return router.generate({ provider: "local", instruction: "বাংলা রিপোর্ট", context: {}, cloudConsent: false });
  });
  expect(result.provider).toBe("local");
  expect(result.content).toContain("বাংলা রিপোর্ট");
  expect(result.sourceRefs).toEqual(["s1"]);
  expect(result.model).toBe("mock-local");
});
