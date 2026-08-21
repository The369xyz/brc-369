#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const exampleRoot = path.join(repoRoot, "examples", "minimal-regtest");
const deploymentPath = path.join(exampleRoot, "deployment.local.json");
const deploymentExamplePath = path.join(exampleRoot, "deployment.example.json");
const buildRoot = path.join(exampleRoot, "build");

const keyMap = {
  background: "BACKGROUND_INSCRIPTION_ID",
  body: "BODY_INSCRIPTION_ID",
  eyesBlue: "EYES_BLUE_INSCRIPTION_ID",
  eyesGreen: "EYES_GREEN_INSCRIPTION_ID",
  hat: "HAT_INSCRIPTION_ID",
  unrevealed: "UNREVEALED_INSCRIPTION_ID",
  ordjs: "ORDJS_INSCRIPTION_ID",
  imageRenderer: "IMAGE_RENDERER_INSCRIPTION_ID",
  handler: "HANDLER_INSCRIPTION_ID",
  main: "MAIN_INSCRIPTION_ID"
};

const buildTargets = [
  {
    source: "src/runtime/main.template.js",
    output: "runtime/main.js",
    required: ["ordjs"]
  },
  {
    source: "src/runtime/config.template.js",
    output: "runtime/config.js",
    required: ["unrevealed", "imageRenderer", "handler"]
  },
  {
    source: "src/runtime/config-v2-unrevealed.template.js",
    output: "runtime/config-v2-unrevealed.js",
    required: ["unrevealed", "imageRenderer", "handler"]
  },
  {
    source: "src/runtime/config-v3-revealed.template.js",
    output: "runtime/config-v3-revealed.js",
    required: ["unrevealed", "imageRenderer", "handler"]
  },
  {
    source: "src/runtime/ordjs.js",
    output: "runtime/ordjs.js",
    required: []
  },
  {
    source: "src/runtime/imageRenderer.js",
    output: "runtime/imageRenderer.js",
    required: []
  },
  {
    source: "src/runtime/handler.js",
    output: "runtime/handler.js",
    required: []
  },
  {
    source: "src/states/item-1-v1.template.js",
    output: "states/item-1-v1.js",
    required: ["background", "body", "eyesBlue"]
  },
  {
    source: "src/states/item-1-v2.template.js",
    output: "states/item-1-v2.js",
    required: ["background", "body", "eyesGreen", "hat"]
  },
  {
    source: "src/states/item-2-v1.template.js",
    output: "states/item-2-v1.js",
    required: ["background", "body", "eyesGreen", "hat"]
  }
];

async function ensureDeployment() {
  try {
    await fs.access(deploymentPath);
  } catch {
    await fs.copyFile(deploymentExamplePath, deploymentPath);
    console.log(`Created ${path.relative(repoRoot, deploymentPath)} from the example file.`);
  }
}

async function readDeployment() {
  await ensureDeployment();
  return JSON.parse(await fs.readFile(deploymentPath, "utf8"));
}

async function writeDeployment(deployment) {
  await fs.writeFile(deploymentPath, `${JSON.stringify(deployment, null, 2)}\n`);
}

function usage(exitCode = 0) {
  console.log(`BRC-369 developer helper

Usage:
  node tools/brc369.mjs status
  node tools/brc369.mjs set <key> <inscription-id>
  node tools/brc369.mjs build
  node tools/brc369.mjs validate-files
  node tools/brc369.mjs validate-tree [--main <id>] [--ord-url <url>]
  node tools/brc369.mjs reset --yes

The default deployment file is:
  examples/minimal-regtest/deployment.local.json
`);
  process.exit(exitCode);
}

function isInscriptionId(value) {
  return /^[0-9a-f]{64}i\d+$/.test(value);
}

function replaceTokens(text, deployment, extra = {}) {
  const values = { ...extra };
  for (const [key, token] of Object.entries(keyMap)) {
    values[token] = deployment.ids[key] || "";
  }
  return text.replace(/\{\{([A-Z0-9_]+)\}\}/g, (match, token) => {
    const value = values[token];
    return value ? value : match;
  });
}

async function copyParentsAndAssets() {
  const staticDirs = ["src/assets", "src/parents"];
  for (const dir of staticDirs) {
    const source = path.join(exampleRoot, dir);
    const dest = path.join(buildRoot, dir.replace(/^src\//, ""));
    await fs.mkdir(dest, { recursive: true });
    for (const entry of await fs.readdir(source, { withFileTypes: true })) {
      if (entry.isFile()) {
        await fs.copyFile(path.join(source, entry.name), path.join(dest, entry.name));
      }
    }
  }
}

async function build() {
  const deployment = await readDeployment();
  await fs.rm(buildRoot, { recursive: true, force: true });
  await fs.mkdir(buildRoot, { recursive: true });
  await copyParentsAndAssets();

  const built = [];
  const blocked = [];

  for (const target of buildTargets) {
    const missing = target.required.filter((key) => !deployment.ids[key]);
    if (missing.length) {
      blocked.push({ output: target.output, missing });
      continue;
    }
    const sourcePath = path.join(exampleRoot, target.source);
    const outputPath = path.join(buildRoot, target.output);
    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    const source = await fs.readFile(sourcePath, "utf8");
    await fs.writeFile(outputPath, replaceTokens(source, deployment));
    built.push(target.output);
  }

  if (deployment.ids.main) {
    const itemTemplate = await fs.readFile(path.join(exampleRoot, "src/items/item.template.html"), "utf8");
    await fs.mkdir(path.join(buildRoot, "items"), { recursive: true });
    for (let itemId = 1; itemId <= deployment.collection.supply; itemId += 1) {
      const output = replaceTokens(itemTemplate, deployment, { ITEM_ID: String(itemId) });
      await fs.writeFile(path.join(buildRoot, "items", `item-${itemId}.html`), output);
      built.push(`items/item-${itemId}.html`);
    }
  } else {
    blocked.push({ output: "items/item-*.html", missing: ["main"] });
  }

  console.log(`Built ${built.length} file(s) in ${path.relative(repoRoot, buildRoot)}.`);
  for (const file of built) console.log(`  + ${file}`);
  if (blocked.length) {
    console.log("\nWaiting for inscription IDs:");
    for (const item of blocked) console.log(`  - ${item.output}: ${item.missing.join(", ")}`);
  }
}

async function status() {
  const deployment = await readDeployment();
  console.log(`Network: ${deployment.network}`);
  console.log(`Ord server: ${deployment.ord_server}`);
  console.log(`Collection: ${deployment.collection.name} (${deployment.collection.supply} items)`);
  console.log("\nInscription IDs:");
  for (const [key, value] of Object.entries(deployment.ids)) {
    console.log(`  ${key.padEnd(24)} ${value || "<missing>"}`);
  }
}

async function setId(key, value) {
  const deployment = await readDeployment();
  if (!(key in deployment.ids)) {
    throw new Error(`Unknown key: ${key}. Run status to see valid keys.`);
  }
  if (!isInscriptionId(value)) {
    throw new Error("Value must be an inscription ID in the form <64 hex characters>i<index>.");
  }
  deployment.ids[key] = value;
  await writeDeployment(deployment);
  console.log(`Saved ${key} = ${value}`);
}

async function walkFiles(dir) {
  const files = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walkFiles(full));
    else files.push(full);
  }
  return files;
}

async function validateFiles() {
  const files = (await walkFiles(buildRoot)).filter((file) => /\.(js|html|json|svg)$/.test(file));
  const errors = [];

  for (const file of files) {
    const text = await fs.readFile(file, "utf8");
    if (/\{\{[A-Z0-9_]+\}\}/.test(text)) {
      errors.push(`${path.relative(repoRoot, file)} contains unresolved template tokens`);
    }
    if (/REPLACE_WITH_/.test(text)) {
      errors.push(`${path.relative(repoRoot, file)} contains a replacement placeholder`);
    }
    if (file.endsWith(".js")) {
      const result = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
      if (result.status !== 0) errors.push(`${path.relative(repoRoot, file)}: ${result.stderr.trim()}`);
    }
    if (file.endsWith(".json")) {
      try { JSON.parse(text); } catch (error) { errors.push(`${path.relative(repoRoot, file)}: ${error.message}`); }
    }
  }

  if (errors.length) {
    console.error("Validation failed:");
    for (const error of errors) console.error(`  - ${error}`);
    process.exitCode = 1;
    return;
  }
  console.log(`Validated ${files.length} generated file(s).`);
}

async function getAllChildren(ordUrl, inscriptionId) {
  const ids = [];
  let page = 0;
  while (true) {
    const suffix = page > 0 ? `/${page}` : "";
    const response = await fetch(`${ordUrl}/r/children/${inscriptionId}${suffix}`);
    if (!response.ok) throw new Error(`Ord server returned ${response.status} for ${inscriptionId}`);
    const result = await response.json();
    if (Array.isArray(result.ids)) ids.push(...result.ids);
    if (!result.more) return ids;
    page += 1;
  }
}

async function getContent(ordUrl, inscriptionId) {
  const response = await fetch(`${ordUrl}/content/${inscriptionId}`);
  if (!response.ok) throw new Error(`Ord server returned ${response.status} for content ${inscriptionId}`);
  return response.text();
}

function parseFlag(args, flag, fallback) {
  const index = args.indexOf(flag);
  return index >= 0 ? args[index + 1] : fallback;
}

async function validateTree(args) {
  const deployment = await readDeployment();
  const mainId = parseFlag(args, "--main", deployment.ids.main);
  const ordUrl = parseFlag(args, "--ord-url", deployment.ord_server).replace(/\/$/, "");
  if (!mainId) throw new Error("Main inscription ID is missing. Set it or pass --main.");

  const mainChildren = await getAllChildren(ordUrl, mainId);
  if (!mainChildren.length) throw new Error("Main has no children; Settings is missing.");

  const settingsId = mainChildren[0];
  const settingsChildren = await getAllChildren(ordUrl, settingsId);
  if (!settingsChildren.length) throw new Error("Settings has no children; NFT HTML Parent is missing.");
  if (settingsChildren.length < 2) throw new Error("Settings has no Config child after the NFT HTML Parent.");

  const htmlParentId = settingsChildren[0];
  const htmlItems = await getAllChildren(ordUrl, htmlParentId);
  const activeConfigId = settingsChildren.at(-1);

  const expectedActiveConfig = deployment.ids.configV3Revealed
    || deployment.ids.configV2Unrevealed
    || deployment.ids.configV1;

  const checks = [
    ["Main child 0 is Settings", settingsId, deployment.ids.settings],
    ["Settings child 0 is NFT HTML Parent", htmlParentId, deployment.ids.nftHtmlParent],
    ["Absolute last Settings child is active Config", activeConfigId, expectedActiveConfig]
  ];

  console.log(`BRC-369 tree validation via ${ordUrl}`);
  for (const [label, actual, expected] of checks) {
    const matches = !expected || actual === expected;
    console.log(`${matches ? "✓" : "✗"} ${label}`);
    console.log(`  actual:   ${actual}`);
    if (expected) console.log(`  expected: ${expected}`);
    if (!matches) process.exitCode = 1;
  }

  console.log(`\nMain children: ${mainChildren.length}`);
  console.log(`Settings children: ${settingsChildren.length}`);
  console.log(`NFT HTML items: ${htmlItems.length}`);

  if (htmlItems.length !== deployment.collection.supply) {
    console.log(`✗ Expected ${deployment.collection.supply} NFT HTML item(s), found ${htmlItems.length}`);
    process.exitCode = 1;
  } else {
    console.log(`✓ NFT HTML item count matches supply (${deployment.collection.supply})`);
  }

  for (let itemId = 1; itemId <= deployment.collection.supply; itemId += 1) {
    const expectedHtmlId = deployment.ids[`item${itemId}Html`];
    if (expectedHtmlId && !htmlItems.includes(expectedHtmlId)) {
      console.log(`✗ Item ${itemId} HTML ${expectedHtmlId} is not a child of the NFT HTML Parent`);
      process.exitCode = 1;
      continue;
    }
    const htmlId = expectedHtmlId || htmlItems[itemId - 1];
    if (!htmlId) continue;
    const html = await getContent(ordUrl, htmlId);
    const hasItemId = new RegExp(`id=["']${itemId}["']`).test(html);
    const hasMainId = html.includes(mainId);
    console.log(`${hasItemId && hasMainId ? "✓" : "✗"} Item ${itemId} HTML references item ID and Main`);
    if (!hasItemId || !hasMainId) process.exitCode = 1;
  }

  if (deployment.collection.mode === "separate-attributes") {
    for (let itemId = 1; itemId <= deployment.collection.supply; itemId += 1) {
      const parentId = mainChildren[itemId];
      if (!parentId) {
        console.log(`✗ Item ${itemId} Attributes Parent is missing at Main child ${itemId}`);
        process.exitCode = 1;
        continue;
      }
      const states = await getAllChildren(ordUrl, parentId);
      const expectedState = itemId === 1
        ? (deployment.ids.item1StateV2 || deployment.ids.item1StateV1)
        : deployment.ids.item2StateV1;
      const activeState = states.at(-1);
      const stateMatches = !expectedState || activeState === expectedState;
      console.log(`${states.length && stateMatches ? "✓" : "✗"} Item ${itemId}: parent ${parentId}, states ${states.length}`);
      if (activeState) console.log(`  active:   ${activeState}`);
      if (expectedState) console.log(`  expected: ${expectedState}`);
      if (!states.length || !stateMatches) process.exitCode = 1;
    }
  }
}

async function reset(args) {
  if (!args.includes("--yes")) {
    throw new Error("Reset deletes the local deployment record and generated build files. Re-run with --yes to confirm.");
  }

  await fs.rm(deploymentPath, { force: true });
  await fs.rm(buildRoot, { recursive: true, force: true });
  await fs.mkdir(buildRoot, { recursive: true });
  await fs.writeFile(path.join(buildRoot, ".gitkeep"), "");

  console.log("Reset the local Regtest example.");
  console.log(`  removed: ${path.relative(repoRoot, deploymentPath)}`);
  console.log(`  cleared: ${path.relative(repoRoot, buildRoot)}`);
  console.log("Run example:status or example:build to create a fresh deployment.local.json.");
}

const [command, ...args] = process.argv.slice(2);
try {
  if (!command || command === "help" || command === "--help") usage();
  if (command === "status") await status();
  else if (command === "set") {
    if (args.length !== 2) usage(1);
    await setId(args[0], args[1]);
  } else if (command === "build") await build();
  else if (command === "validate-files") await validateFiles();
  else if (command === "validate-tree") await validateTree(args);
  else if (command === "reset") await reset(args);
  else usage(1);
} catch (error) {
  console.error(`Error: ${error.message}`);
  process.exitCode = 1;
}
