#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const releaseManifestMode = process.argv.includes("--release-manifest");
const manifestName = releaseManifestMode ? "SHA256SUMS.txt" : "WORKTREE-SHA256SUMS.txt";

async function walk(dir) {
  const result = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    if ([".git", "node_modules"].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) result.push(...await walk(full));
    else result.push(full);
  }
  return result;
}

const files = await walk(root);

async function verifyChecksumManifest() {
  const manifestPath = path.join(root, manifestName);
  let manifest;
  try { manifest = await fs.readFile(manifestPath, "utf8"); }
  catch (error) {
    errors.push(`${manifestName}: cannot read checksum manifest: ${error.message}`);
    return;
  }

  const listed = new Set();
  for (const [index, rawLine] of manifest.split(/\r?\n/).entries()) {
    const line = rawLine.trim();
    if (!line) continue;
    const match = line.match(/^([0-9a-f]{64})\s+(.+)$/i);
    if (!match) {
      errors.push(`${manifestName}:${index + 1}: malformed checksum entry`);
      continue;
    }

    const expected = match[1].toLowerCase();
    const relative = match[2].replace(/^\.\//, "");
    const target = path.resolve(root, relative);
    const normalized = path.relative(root, target).split(path.sep).join("/");
    if (normalized !== relative || normalized.startsWith("../") || normalized === ".." ||
        path.isAbsolute(normalized) || relative === manifestName || listed.has(relative)) {
      errors.push(`${manifestName}: invalid or duplicate path ${relative}`);
      continue;
    }
    listed.add(relative);

    try {
      const data = await fs.readFile(target);
      const actual = createHash("sha256").update(data).digest("hex");
      if (actual !== expected) errors.push(`${relative}: SHA-256 mismatch`);
    } catch {
      errors.push(`${manifestName}: missing listed file ${relative}`);
    }
  }
  if (!listed.size) errors.push(`${manifestName}: empty manifest`);
  if (!releaseManifestMode) {
    if (!listed.has("SHA256SUMS.txt")) errors.push(`${manifestName}: historical manifest is not covered`);
    // When run in a checkout, ensure every tracked path (except this manifest)
    // is represented. Source archives can still be checked without Git.
    const gitRoot = spawnSync("git", ["rev-parse", "--show-toplevel"], { cwd: root, encoding: "utf8" });
    if (gitRoot.status === 0 && path.resolve(gitRoot.stdout.trim()) === root) {
      const result = spawnSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8" });
      if (result.status !== 0) errors.push("Cannot enumerate tracked files");
      else {
        for (const relative of result.stdout.split("\0").filter(Boolean)) {
          if (relative !== manifestName && !listed.has(relative)) errors.push(`${manifestName}: unlisted tracked file ${relative}`);
        }
      }
    }
  }
}

await verifyChecksumManifest();

for (const file of files) {
  const relative = path.relative(root, file);
  if (/\.(js|mjs)$/.test(file)) {
    const result = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
    if (result.status !== 0) errors.push(`${relative}: ${result.stderr.trim()}`);
  }
  if (file.endsWith(".json")) {
    try { JSON.parse(await fs.readFile(file, "utf8")); }
    catch (error) { errors.push(`${relative}: invalid JSON: ${error.message}`); }
  }
  if (file.endsWith(".md")) {
    const text = await fs.readFile(file, "utf8");
    const links = [...text.matchAll(/!?\[[^\]]*\]\(([^)]+)\)/g)].map((match) => match[1].trim());
    for (const link of links) {
      if (/^(https?:|mailto:|#)/.test(link)) continue;
      const withoutTitle = link.split(/\s+["']/)[0];
      const targetText = withoutTitle.split("#")[0];
      if (!targetText) continue;
      const target = path.resolve(path.dirname(file), decodeURIComponent(targetText));
      try { await fs.access(target); }
      catch { errors.push(`${relative}: broken relative link ${link}`); }
    }
  }
}

const required = [
  "README.md",
  "SPECIFICATION.md",
  "TESTING.md",
  "LICENSE",
  "tests/runtime-smoke.mjs",
  "tools/README.md",
  "docs/00-regtest-quickstart.md",
  "protocol/main.js",
  "protocol/config.js",
  "protocol/handler.js",
  "protocol/imageRenderer.js",
  "protocol/ordjs.js",
  "examples/minimal-regtest/README.md",
  "examples/akuaku/README.md",
  "assets/diagrams/01-core-tree.svg",
  "assets/diagrams/08-regtest-workflow.svg",
  "assets/diagrams/09-regtest-state-update.svg"
];

for (const relative of required) {
  try { await fs.access(path.join(root, relative)); }
  catch { errors.push(`Missing required file: ${relative}`); }
}

for (const relative of ["README.md", "docs/00-regtest-quickstart.md", "examples/minimal-regtest/README.md"]) {
  const text = (await fs.readFile(path.join(root, relative), "utf8")).toLowerCase();
  if (text.includes("signet")) errors.push(`${relative}: unexpected Signet reference; BRC-369 developer flow is Regtest-first`);
}

const treeSvg = await fs.readFile(path.join(root, "assets/diagrams/01-core-tree.svg"), "utf8");
for (const label of ["NFT HTML Parent", "Settings", "Active Config"]) {
  if (!treeSvg.includes(label)) errors.push(`01-core-tree.svg is missing label: ${label}`);
}

if (errors.length) {
  console.error(`Repository check failed with ${errors.length} error(s):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log(`Repository check passed (${files.length} files checked; exact bytes against ${manifestName}).`);
