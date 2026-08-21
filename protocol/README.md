# BRC-369 reference starter

Official BRC-369 website: [www.the369.xyz](https://www.the369.xyz)


This folder contains the clean, minimum reference runtime for a new collection. It is not the AkuAku source and it is not the only valid BRC-369 implementation.

## Files

- `main.js` — immutable bootstrap; finalize before inscription.
- `config.js` — active Config template.
- `handler.js` — reference resolver for both attribute modes.
- `imageRenderer.js` — deterministic layered Canvas Renderer.
- `ordjs.js` — minimal parent/child resolver.
- `item.html` — minimal NFT HTML entrypoint.
- `attributes.separate.js` — one separate item-state example.
- `attributes.shared.js` — one shared-dataset example.
- `deployment-plan.example.json` — inscription ID checklist.

## What is protocol and what is implementation?

The BRC-369 protocol defines the tree positions, active-last-child rule and authority model. These source files are a practical starter implementation.

A developer may replace before deployment:

- the Main runtime contract;
- the Handler name or arguments;
- the Renderer and output format;
- the attribute schema;
- OrdJS with another compatible resolver;
- error handling and additional scripts.

After Main is inscribed, Main itself is immutable. Any future flexibility must already be supported by that Main.

## Recommended development flow

Do not start on Mainnet. Complete the [minimal Regtest example](../examples/minimal-regtest/README.md), including a state update, before adapting these files.

At a minimum:

1. Inscribe assets, OrdJS, Renderer and Handler.
2. Put the OrdJS inscription ID into `main.js`.
3. Put Handler, Renderer and unrevealed IDs into `config.js`.
4. Build the Main child topology for one attribute mode.
5. Replace the Main ID in every item HTML.
6. Validate the complete tree and rendered output on Regtest.
