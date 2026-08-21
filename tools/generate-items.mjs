import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const [mainId, supplyText, outputDir = "generated-items"] = process.argv.slice(2);
const supply = Number.parseInt(supplyText, 10);

if (!mainId || !Number.isInteger(supply) || supply < 1) {
  console.error("Usage: node tools/generate-items.mjs <MAIN_INSCRIPTION_ID> <SUPPLY> [OUTPUT_DIR]");
  process.exit(1);
}

await mkdir(outputDir, { recursive: true });
for (let id = 1; id <= supply; id += 1) {
  const html = `<script id="${id}" src="/content/${mainId}"></script>\n`;
  await writeFile(path.join(outputDir, `${id}.html`), html, "utf8");
}
console.log(`Generated ${supply} item HTML files in ${outputDir}`);
