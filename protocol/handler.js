async function handler({ itemId, config, mainInscriptionId, ord, loadScript }) {
  if (typeof window.imageRenderer !== "function") {
    throw new Error("Image Renderer must expose window.imageRenderer");
  }

  if (config.reveal === false) {
    return window.imageRenderer({
      mode: "unrevealed",
      imageList: [config.unreveal_inscription_id],
      width: config.width,
      height: config.height
    });
  }

  if (config.mode === "separate-attributes") {
    // Reference mapping: Item ID N -> Main child index N.
    const attributesParentId = await ord.getExactChild(mainInscriptionId, itemId);
    const activeAttributesId = await ord.getLastChild(attributesParentId);

    delete window.attr_list;
    await loadScript(`/content/${activeAttributesId}`);

    if (!window.attr_list) {
      throw new Error(`No attr_list found for item ${itemId}`);
    }

    return window.imageRenderer({
      mode: config.mode,
      imageList: window.attr_list,
      width: config.width,
      height: config.height
    });
  }

  if (config.mode === "shared-attributes") {
    const sharedParentId = await ord.getExactChild(mainInscriptionId, 1);
    const activeSharedId = await ord.getLastChild(sharedParentId);

    delete window.inscriptions;
    delete window.collections;
    await loadScript(`/content/${activeSharedId}`);

    const indexes = window.collections?.[itemId];
    if (!Array.isArray(window.inscriptions) || !Array.isArray(indexes)) {
      throw new Error(`No shared attributes found for item ${itemId}`);
    }

    const imageList = indexes.map((index) => window.inscriptions[index]);
    return window.imageRenderer({
      mode: config.mode,
      imageList,
      width: config.width,
      height: config.height
    });
  }

  throw new Error(`Unsupported mode: ${config.mode}`);
}

window.handler = handler;
