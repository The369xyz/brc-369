# From an idea to a BRC-369 collection

This is the practical decision path for a developer who wants a mutable Ordinals collection.

## 1. Define what can change

Write down the mutable parts before coding:

- collection-wide Config;
- one state branch per item;
- one shared state dataset;
- Renderer or Handler versions;
- reveal state;
- creator-controlled, owner-controlled or closed branches.

## 2. Choose a topology

Use the reference `separate-attributes` profile when each item should have an independent state and authority branch.

Use the reference `shared-attributes` profile when items share one compact dataset and the Handler resolves each item from it.

A custom immutable Main may define another deterministic mapping.

## 3. Choose the runtime

Start with the files in [`protocol/`](../protocol/README.md), then decide whether to keep or replace:

- `main.js`;
- `handler.js`;
- `imageRenderer.js`;
- `ordjs.js`;
- Config and attribute schemas.

BRC-369 standardizes the tree and state rule, not the developer's art engine.

## 4. Prove the full design on Regtest

Follow the [minimal Regtest example](../examples/minimal-regtest/README.md). A successful test must prove:

- the required child positions;
- item rendering from inscription content;
- one item-state update;
- one Config update;
- recovery by appending a newer child;
- no required external API, CDN or asset host.

## 5. Rebuild with Mainnet IDs

Regtest and Mainnet inscription IDs differ. Inscribe Mainnet dependencies first, insert their returned IDs into Config and Main, then create the tree in the tested order.

## 6. Keep a deployment record

Record every parent, state, runtime and item inscription ID. The repository includes a JSON checklist and a tree validator so another developer, indexer or auditor can reconstruct the deployment.
