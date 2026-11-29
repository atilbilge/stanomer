#!/usr/bin/env node
/**
 * Automated Help Center Integrity & Scenario Coverage Verification Script
 * Usage: node website/scripts/verify_help_center.mjs
 */
import fs from "fs";
import path from "path";

const ROOT = "/Users/atilbilgeorum/projects/stanomer";
const TRANSLATIONS_PATH = path.join(ROOT, "website/lib/translations.json");
const HELP_DATA_PATH = path.join(ROOT, "website/lib/helpCenterData.ts");
const SIMS_PATH = path.join(ROOT, "website/app/support/[slug]/HelpScreenSimulations.tsx");
const SCENARIOS_DOC_PATH = path.join(ROOT, "docs/HELP_CENTER_E2E_TEST_SCENARIOS.md");
const UI_FILES = [
  HELP_DATA_PATH,
  path.join(ROOT, "website/app/support/HelpDocsShell.tsx"),
  path.join(ROOT, "website/app/support/SupportContent.tsx"),
  path.join(ROOT, "website/app/support/[slug]/HelpArticleView.tsx"),
  SIMS_PATH,
];

const LANGS = ["TR", "EN", "SR_LAT", "SR_CYR", "RU"];
let errors = 0;

function fail(msg) {
  console.error(`❌ FAIL: ${msg}`);
  errors++;
}

function pass(msg) {
  console.log(`✅ PASS: ${msg}`);
}

const translations = JSON.parse(fs.readFileSync(TRANSLATIONS_PATH, "utf8"));
const helpDataSrc = fs.readFileSync(HELP_DATA_PATH, "utf8");
const simsSrc = fs.readFileSync(SIMS_PATH, "utf8");

// 1. Extract all article slugs
const slugMatches = [...helpDataSrc.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]);
const uniqueSlugs = new Set(slugMatches);
if (slugMatches.length !== uniqueSlugs.size) {
  fail("Duplicate article slugs detected in helpCenterData.ts");
} else {
  pass(`${slugMatches.length} unique Help Center articles verified.`);
}

// 2. Verify relatedSlugs point to valid slugs
for (const m of helpDataSrc.matchAll(/relatedSlugs:\s*\[([^\]]+)\]/g)) {
  const refs = [...m[1].matchAll(/"([^"]+)"/g)].map((r) => r[1]);
  for (const ref of refs) {
    if (!uniqueSlugs.has(ref)) {
      fail(`Broken relatedSlug "${ref}" in helpCenterData.ts`);
    }
  }
}
pass("All relatedSlugs references resolve to valid articles.");

// 3. Verify every Agency article has moduleRequirement + moduleNoteKey
const articleBlocks = helpDataSrc.split(/\n  \{\n    slug:/).slice(1);
let agencyArticleCount = 0;
for (const block of articleBlocks) {
  const slug = block.match(/^\s*"([^"]+)"/)?.[1] || "unknown";
  if (block.includes('audience: "agencies"')) {
    agencyArticleCount++;
    if (!block.includes("moduleRequirement:")) {
      fail(`Agency article "${slug}" is missing moduleRequirement`);
    }
    if (!block.includes("moduleNoteKey:")) {
      fail(`Agency article "${slug}" is missing moduleNoteKey`);
    }
  }
}
pass(`All ${agencyArticleCount} Agency articles declare moduleRequirement and moduleNoteKey.`);

// 4. Verify all mockup IDs exist in HelpScreenSimulations.tsx
const usedMockups = [...helpDataSrc.matchAll(/mockup:\s*\{\s*id:\s*"([^"]+)"/g)].map((m) => m[1]);
for (const id of new Set(usedMockups)) {
  if (!simsSrc.includes(`case "${id}":`)) {
    fail(`Mockup id "${id}" referenced in helpCenterData.ts is not implemented in HelpScreenSimulations.tsx`);
  }
}
pass(`All ${new Set(usedMockups).size} referenced UI simulations exist in HelpScreenSimulations.tsx.`);

// 5. Verify every help_* translation key referenced in UI/data exists in all 5 languages
const referencedKeys = new Set();
for (const file of UI_FILES) {
  const src = fs.readFileSync(file, "utf8");
  for (const m of src.matchAll(/"(help_[a-z0-9_]+)"/g)) {
    referencedKeys.add(m[1]);
  }
}

let missingKeyCount = 0;
for (const key of referencedKeys) {
  for (const lang of LANGS) {
    if (translations[lang]?.[key] === undefined || translations[lang][key] === "") {
      fail(`Missing translation key "${key}" in language ${lang}`);
      missingKeyCount++;
    }
  }
}
if (missingKeyCount === 0) {
  pass(`All ${referencedKeys.size} referenced help_* keys exist in all 5 languages (${LANGS.join(", ")}).`);
}

// 6. Verify Brand Kit Rule: Zero em-dashes (—) in any help_* translation
let emDashCount = 0;
for (const lang of LANGS) {
  for (const [k, v] of Object.entries(translations[lang])) {
    if (k.startsWith("help_") && typeof v === "string" && v.includes("—")) {
      fail(`Em-dash (—) found in ${lang}.${k}`);
      emDashCount++;
    }
  }
}
if (emDashCount === 0) {
  pass("Zero em-dashes (—) found across all 5 languages (Brand Kit v4 compliant).");
}

// 7. Verify E2E QA Scenarios Doc maps to valid Help Center slugs
if (fs.existsSync(SCENARIOS_DOC_PATH)) {
  const doc = fs.readFileSync(SCENARIOS_DOC_PATH, "utf8");
  const scenarioRoutes = [...doc.matchAll(/\/support\/([a-z0-9-]+)/g)].map((m) => m[1]);
  const coveredSlugs = new Set(scenarioRoutes);
  for (const slug of coveredSlugs) {
    if (!uniqueSlugs.has(slug)) {
      fail(`QA Scenarios doc references non-existent Help route: /support/${slug}`);
    }
  }
  const uncovered = [...uniqueSlugs].filter((s) => !coveredSlugs.has(s));
  if (uncovered.length > 0) {
    fail(`Articles not covered in QA Scenarios doc: ${uncovered.join(", ")}`);
  } else {
    pass(`100% of ${uniqueSlugs.size} Help Center articles are mapped in docs/HELP_CENTER_E2E_TEST_SCENARIOS.md.`);
  }
} else {
  fail("Missing docs/HELP_CENTER_E2E_TEST_SCENARIOS.md");
}

if (errors > 0) {
  console.error(`\nVerification failed with ${errors} error(s).`);
  process.exit(1);
} else {
  console.log("\n🎉 All Help Center integrity & scenario coverage checks passed!");
}
