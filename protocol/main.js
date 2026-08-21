(() => {
  "use strict";

  const ORDJS_INSCRIPTION_ID = "REPLACE_WITH_ORDJS_INSCRIPTION_ID";
  const mainScript = document.currentScript;
  if (!mainScript) throw new Error("Main must be loaded as an external script");

  const itemId = Number.parseInt(mainScript.getAttribute("id"), 10);
  if (!Number.isInteger(itemId) || itemId < 1) {
    throw new Error("Item ID must be a positive integer");
  }

  const mainInscriptionId = new URL(mainScript.src).pathname.split("/").filter(Boolean).pop();

  if (document.readyState === "complete") {
    bootstrap().catch(showError);
  } else {
    window.addEventListener("load", () => bootstrap().catch(showError), { once: true });
  }

  async function bootstrap() {
    await loadScript(`/content/${ORDJS_INSCRIPTION_ID}`);
    const ord = new OrdJS("");
    const settingsParentId = await ord.getExactChild(mainInscriptionId, 0);
    const activeConfigId = await ord.getLastChild(settingsParentId);

    delete window.config;
    await loadScript(`/content/${activeConfigId}`);
    if (!window.config) throw new Error("Config must expose window.config");

    for (const scriptUrl of window.config.scripts || []) {
      await loadScript(scriptUrl);
    }

    if (typeof window.handler !== "function") {
      throw new Error("Handler script must expose window.handler");
    }

    await window.handler({
      itemId,
      config: window.config,
      mainInscriptionId,
      settingsParentId,
      activeConfigId,
      ord,
      loadScript
    });
  }

  function loadScript(url) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = url;
      script.onload = resolve;
      script.onerror = () => reject(new Error(`Failed to load ${url}`));
      document.head.appendChild(script);
    });
  }

  function showError(error) {
    console.error(error);
    const pre = document.createElement("pre");
    pre.textContent = `BRC-369 error: ${error.message}`;
    pre.style.cssText = "box-sizing:border-box;margin:0;padding:24px;background:#05090d;color:#fff;min-height:100vh;white-space:pre-wrap";
    document.body.replaceChildren(pre);
  }
})();
