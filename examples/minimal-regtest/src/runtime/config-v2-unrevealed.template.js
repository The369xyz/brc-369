window.config = {
  protocol: "brc-369",
  protocol_version: "1.0",
  name: "BRC-369 Regtest Demo",
  symbol: "B369DEMO",
  description: "Config v2 demonstrates a collection-wide unrevealed state.",
  supply: 2,

  mode: "separate-attributes",
  reveal: false,
  unreveal_inscription_id: "{{UNREVEALED_INSCRIPTION_ID}}",
  width: 512,
  height: 512,

  scripts: [
    "/content/{{IMAGE_RENDERER_INSCRIPTION_ID}}",
    "/content/{{HANDLER_INSCRIPTION_ID}}"
  ]
};
