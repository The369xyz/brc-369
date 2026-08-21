window.config = {
  protocol: "brc-369",
  protocol_version: "1.0",
  name: "BRC-369 Regtest Demo",
  symbol: "B369DEMO",
  description: "A two-item mutable collection deployed on Bitcoin Regtest.",
  supply: 2,

  mode: "separate-attributes",
  reveal: true,
  unreveal_inscription_id: "{{UNREVEALED_INSCRIPTION_ID}}",
  width: 512,
  height: 512,

  scripts: [
    "/content/{{IMAGE_RENDERER_INSCRIPTION_ID}}",
    "/content/{{HANDLER_INSCRIPTION_ID}}"
  ]
};
