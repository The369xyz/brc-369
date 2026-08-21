# Configuration

Config is the mutable runtime control layer of a BRC-369 deployment. Main resolves the absolute last child of Settings and loads it as the active Config.

## Minimal reference Config

```js
window.config = {
  mode: "separate-attributes",
  reveal: true,
  unreveal_inscription_id: "UNREVEALED_INSCRIPTION_ID",
  width: 1920,
  height: 1920,
  scripts: [
    "/content/IMAGE_RENDERER_INSCRIPTION_ID",
    "/content/HANDLER_INSCRIPTION_ID"
  ]
};
```

## Optional discovery fields

These fields are useful for humans, explorers and future integrations, but they are not required for the NFT output to render:

```js
protocol: "brc-369"
protocol_version: "1.0"
name: "Collection Name"
symbol: "SYMBOL"
description: "..."
supply: 369
logo_inscription_id: "..."
```

A developer may add any project-specific fields. AkuAku, for example, adds eyebrow transform settings for its own Renderer.

## Mode warning

A newer Config can technically set another `mode`, but this does not rebuild the deployed parent/child topology. The result normally breaks resolution until another Config restores the correct mode.
