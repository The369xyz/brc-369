function getImageAttributes(id) {
  if (!collections[id]) return [];

  return collections[id].map((index) => inscriptions[index]);
}

async function handler(id, config, inscription_id_main) {
  const ord = new OrdJS("");
  if (config.reveal !== false) {
    if (config.mode === "shared-attributes") {
      const ins_parrent_of_attributes_list = await ord.getExactChild(
        inscription_id_main,
        1
      );
      const inscription_id_attributes = await ord.getLastChildren(
        ins_parrent_of_attributes_list
      );
      await loadScript(`/content/${inscription_id_attributes}`);
      const final_image_attributes = getImageAttributes(id);
      createImageWithLayers(
        config.mode,
        final_image_attributes,
        config.width,
        config.height,
        config.eyebrow_config
      )
        .then(() => {})
        .catch((error) => {
          console.error("Error creating image:", error);
        });
    }
    if (config.mode === "separate-attributes") {
      const ins_parrent_of_attr = await ord.getExactChild(
        inscription_id_main,
        id
      );
      const ins_attr = await ord.getLastChildren(ins_parrent_of_attr);
      await loadScript(`/content/${ins_attr}`);
      createImageWithLayers(
        config.mode,
        attr_list,
        config.width,
        config.height,
        config.eyebrow_config
      )
        .then(() => {})
        .catch((error) => {
          console.error("Error creating image:", error);
        });
    }
  } else {
    createImageWithLayers(
      "unreveal",
      [config.unreveal_inscription_id],
      config.width,
      config.height,
      config.eyebrow_config
    )
      .then(() => {})
      .catch((error) => {
        console.error("Error creating image:", error);
      });
  }
}
