#!/usr/bin/env node
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (relative) => fs.readFile(path.join(root, relative), "utf8");

function makeBrowserContext() {
  const drawCalls = [];
  const bodyChildren = [];
  const errors = [];

  class MockImage {
    set src(value) {
      this._src = value;
      queueMicrotask(() => this.onload?.());
    }
    get src() { return this._src; }
  }

  const body = {
    style: {},
    replaceChildren(...children) {
      bodyChildren.splice(0, bodyChildren.length, ...children);
    }
  };

  const document = {
    body,
    head: { appendChild() {} },
    readyState: "complete",
    currentScript: null,
    createElement(tag) {
      if (tag === "canvas") {
        return {
          tagName: "CANVAS",
          style: {},
          width: 0,
          height: 0,
          getContext(type) {
            assert.equal(type, "2d");
            return {
              drawImage(image, x, y, width, height) {
                drawCalls.push({ src: image.src, x, y, width, height });
              }
            };
          }
        };
      }
      if (tag === "script") return { src: "", onload: null, onerror: null };
      if (tag === "pre") return { style: {}, textContent: "" };
      throw new Error(`Unexpected element: ${tag}`);
    }
  };

  const context = vm.createContext({
    console: {
      log: console.log,
      warn: console.warn,
      error: (...args) => errors.push(args.map(String).join(" "))
    },
    URL,
    setTimeout,
    clearTimeout,
    queueMicrotask,
    Image: MockImage,
    document,
    fetch: async () => { throw new Error("fetch mock not configured"); }
  });
  context.window = context;
  context.globalThis = context;
  context.addEventListener = () => {};

  return { context, document, drawCalls, bodyChildren, errors };
}

async function evaluate(context, relative) {
  vm.runInContext(await read(relative), context, { filename: relative });
}

async function testOrdResolver() {
  const { context } = makeBrowserContext();
  const pages = new Map([
    ["/r/children/parent", { ids: ["c0", "c1"], more: true }],
    ["/r/children/parent/1", { ids: ["c2", "c3"], more: false }],
    ["/r/children/empty", { ids: [], more: false }]
  ]);
  context.fetch = async (url) => ({
    ok: pages.has(url),
    status: pages.has(url) ? 200 : 404,
    json: async () => pages.get(url)
  });

  await evaluate(context, "protocol/ordjs.js");
  const ord = new context.OrdJS("");
  assert.equal(await ord.getExactChild("parent", 0), "c0");
  assert.equal(await ord.getExactChild("parent", 2), "c2");
  assert.equal(await ord.getLastChild("parent"), "c3");
  await assert.rejects(() => ord.getExactChild("parent", 9), /not found/);
  await assert.rejects(() => ord.getLastChild("empty"), /No children/);
}

async function testReferenceHandlerAndRenderer() {
  const browser = makeBrowserContext();
  const { context, drawCalls } = browser;
  await evaluate(context, "protocol/imageRenderer.js");
  await evaluate(context, "protocol/handler.js");

  const ord = {
    async getExactChild(parent, index) {
      assert.equal(parent, "main-id");
      assert.equal(index, 2);
      return "item-2-parent";
    },
    async getLastChild(parent) {
      assert.equal(parent, "item-2-parent");
      return "item-2-state";
    }
  };

  const loadScript = async (url) => {
    assert.equal(url, "/content/item-2-state");
    context.attr_list = {
      background: ["bg-id"],
      body: ["body-id"],
      eyes: ["eyes-id"]
    };
  };

  await context.handler({
    itemId: 2,
    config: { mode: "separate-attributes", reveal: true, width: 512, height: 512 },
    mainInscriptionId: "main-id",
    ord,
    loadScript
  });

  assert.deepEqual(drawCalls.map((call) => call.src), [
    "/content/bg-id",
    "/content/body-id",
    "/content/eyes-id"
  ]);

  drawCalls.length = 0;
  await context.handler({
    itemId: 2,
    config: {
      mode: "separate-attributes",
      reveal: false,
      unreveal_inscription_id: "hidden-id",
      width: 512,
      height: 512
    },
    mainInscriptionId: "main-id",
    ord,
    loadScript
  });
  assert.deepEqual(drawCalls.map((call) => call.src), ["/content/hidden-id"]);

  drawCalls.length = 0;
  const sharedOrd = {
    async getExactChild(parent, index) {
      assert.equal(parent, "main-id");
      assert.equal(index, 1);
      return "shared-parent";
    },
    async getLastChild(parent) {
      assert.equal(parent, "shared-parent");
      return "shared-state";
    }
  };
  await context.handler({
    itemId: 7,
    config: { mode: "shared-attributes", reveal: true, width: 256, height: 256 },
    mainInscriptionId: "main-id",
    ord: sharedOrd,
    loadScript: async (url) => {
      assert.equal(url, "/content/shared-state");
      context.inscriptions = ["layer-a", "layer-b", "layer-c"];
      context.collections = { 7: [2, 0] };
    }
  });
  assert.deepEqual(drawCalls.map((call) => call.src), ["/content/layer-c", "/content/layer-a"]);
}

async function testFullMainBootstrap() {
  const browser = makeBrowserContext();
  const { context, document, drawCalls, bodyChildren, errors } = browser;

  const sources = {
    "/content/ordjs-id": await read("protocol/ordjs.js"),
    "/content/renderer-id": await read("protocol/imageRenderer.js"),
    "/content/handler-id": await read("protocol/handler.js"),
    "/content/config-id": `window.config = {\n` +
      `  mode: "separate-attributes", reveal: true, width: 640, height: 640,\n` +
      `  scripts: ["/content/renderer-id", "/content/handler-id"]\n` +
      `};`,
    "/content/state-id": `window.attr_list = { background: ["bg"], face: ["face"], hat: ["hat"] };`
  };

  const childPages = new Map([
    ["/r/children/main-id", { ids: ["settings-id", "item-1-parent", "item-2-parent"], more: false }],
    ["/r/children/settings-id", { ids: ["html-parent-id", "config-old-id"], more: true }],
    ["/r/children/settings-id/1", { ids: ["config-id"], more: false }],
    ["/r/children/item-2-parent", { ids: ["state-old-id"], more: true }],
    ["/r/children/item-2-parent/1", { ids: ["state-id"], more: false }]
  ]);

  context.fetch = async (url) => ({
    ok: childPages.has(url),
    status: childPages.has(url) ? 200 : 404,
    json: async () => childPages.get(url)
  });

  document.currentScript = {
    src: "http://127.0.0.1:8080/content/main-id",
    getAttribute(name) { return name === "id" ? "2" : null; }
  };

  document.head.appendChild = (script) => {
    queueMicrotask(() => {
      const code = sources[script.src];
      if (!code) {
        script.onerror?.(new Error(`Missing mock source ${script.src}`));
        return;
      }
      try {
        vm.runInContext(code, context, { filename: script.src });
        script.onload?.();
      } catch (error) {
        script.onerror?.(error);
      }
    });
  };

  let main = await read("protocol/main.js");
  main = main.replace("REPLACE_WITH_ORDJS_INSCRIPTION_ID", "ordjs-id");
  vm.runInContext(main, context, { filename: "protocol/main.js" });

  const deadline = Date.now() + 2000;
  while (bodyChildren.length === 0 && Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, 5));
  }

  assert.equal(errors.length, 0, errors.join("\n"));
  assert.equal(bodyChildren[0]?.tagName, "CANVAS");
  assert.equal(bodyChildren[0]?.width, 640);
  assert.deepEqual(drawCalls.map((call) => call.src), [
    "/content/bg",
    "/content/face",
    "/content/hat"
  ]);
}

await testOrdResolver();
await testReferenceHandlerAndRenderer();
await testFullMainBootstrap();

console.log("Runtime smoke tests passed: resolver, separate mode, shared mode, reveal and full Main bootstrap.");
