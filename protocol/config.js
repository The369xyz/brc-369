window.config = {
  // Optional discovery fields. The runtime can work without them.
  protocol: "brc-369",
  protocol_version: "1.0",
  name: "Example Collection",
  symbol: "EXAMPLE",
  description: "A fully on-chain dynamic Bitcoin Ordinals collection.",
  supply: 369,
  logo_inscription_id: "REPLACE_WITH_LOGO_INSCRIPTION_ID",

  // Build the Main child topology for one mode and keep using that mode.
  mode: "separate-attributes", // or "shared-attributes"

  reveal: true,
  unreveal_inscription_id: "REPLACE_WITH_UNREVEALED_INSCRIPTION_ID",
  width: 1920,
  height: 1920,

  // Main loads scripts sequentially in this order.
  scripts: [
    "/content/REPLACE_WITH_IMAGE_RENDERER_INSCRIPTION_ID",
    "/content/REPLACE_WITH_HANDLER_INSCRIPTION_ID"
  ]
};
