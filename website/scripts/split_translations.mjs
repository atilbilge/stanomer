import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const sourcePath = path.join(rootDir, "lib", "translations.json");
const outDir = path.join(rootDir, "lib", "locales");

const LANG_FILE_MAP = {
  SR_LAT: "sr_lat.json",
  SR_CYR: "sr_cyr.json",
  EN: "en.json",
  TR: "tr.json",
  RU: "ru.json",
};

const raw = fs.readFileSync(sourcePath, "utf8");
const parsed = JSON.parse(raw);

fs.mkdirSync(outDir, { recursive: true });

for (const [lang, filename] of Object.entries(LANG_FILE_MAP)) {
  const dict = parsed[lang];
  if (!dict || typeof dict !== "object") {
    throw new Error(`Missing language dictionary "${lang}" in ${sourcePath}`);
  }
  const outPath = path.join(outDir, filename);
  const serialized = JSON.stringify(dict);
  if (!fs.existsSync(outPath) || fs.readFileSync(outPath, "utf8") !== serialized) {
    fs.writeFileSync(outPath, serialized, "utf8");
  }
}

console.log(
  `[split_translations] Generated ${Object.keys(LANG_FILE_MAP).length} locale files in website/lib/locales/`
);
