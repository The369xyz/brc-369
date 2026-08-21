# Minimal BRC-369 Regtest example

Official BRC-369 website: [www.the369.xyz](https://www.the369.xyz)


This is the fastest complete path from source files to a working mutable BRC-369 collection.

The demo contains two items and uses the reference `separate-attributes` mapping:

```text
Main child 0 → Settings
Main child 1 → Item #1 Attributes Parent
Main child 2 → Item #2 Attributes Parent
```

Each item is rendered from reusable SVG layer inscriptions. A later state child changes Item #1 from blue eyes to green eyes with a hat.

![Regtest item state update](../../assets/diagrams/09-regtest-state-update.svg)

## What is included

```text
src/
├── assets/                  Reusable SVG layers and unrevealed image
├── runtime/                 Main, Config, OrdJS, Handler and Renderer
├── parents/                 Small inscriptions used as tree parents
├── states/                  Item-state templates
└── items/                   NFT HTML template

build/                       Generated files ready to inscribe
deployment.example.json      Empty tracked template
deployment.local.json        Local ID record created automatically (gitignored)
```

## Before you begin

Install:

- Bitcoin Core with Regtest support;
- a current `ord` binary;
- Node.js 20 or newer for the repository helper scripts.

Current Ord documentation requires Bitcoin Core 28 or newer for inscription creation. The official Regtest testing guide uses `bitcoind -regtest -txindex`, `ord --regtest server`, `ord --regtest wallet --server-url http://127.0.0.1:8080 create`, and `ord --regtest wallet --server-url http://127.0.0.1:8080 inscribe`.

Official references:

- <https://docs.ordinals.com/guides/testing.html>
- <https://docs.ordinals.com/guides/wallet.html>
- <https://docs.ordinals.com/inscriptions/provenance.html>

## 1. Start Bitcoin Core and ord

Terminal 1:

```bash
bitcoind -regtest -txindex -rest -fallbackfee=0.00001
```

Terminal 2:

```bash
ord --regtest server --http-port 8080
```

Create the ord wallet once:

```bash
ord --regtest wallet --server-url http://127.0.0.1:8080 create
```

Get a receive address:

```bash
ord --regtest wallet --server-url http://127.0.0.1:8080 receive
```

Copy the returned address and mine 101 blocks to it:

```bash
bitcoin-cli -regtest generatetoaddress 101 <ORD_RECEIVE_ADDRESS>
```

After every inscription command below, mine one block:

```bash
bitcoin-cli -regtest generatetoaddress 1 <ORD_RECEIVE_ADDRESS>
```

## 2. Build the files that do not need inscription IDs

From the repository root:

```bash
npm run example:build
```

This immediately creates the static assets, parent files, OrdJS, Handler and Renderer under `examples/minimal-regtest/build/`. Files that need IDs are listed as waiting.

Inspect progress at any time:

```bash
npm run example:status
```

## 3. Inscribe reusable assets

Run each command, mine one block, copy its returned inscription ID, and record it with the helper.

```bash
ord --regtest wallet --server-url http://127.0.0.1:8080 inscribe --fee-rate 1 --file examples/minimal-regtest/build/assets/background.svg
npm run example:set -- background <INSCRIPTION_ID>

ord --regtest wallet --server-url http://127.0.0.1:8080 inscribe --fee-rate 1 --file examples/minimal-regtest/build/assets/body.svg
npm run example:set -- body <INSCRIPTION_ID>

ord --regtest wallet --server-url http://127.0.0.1:8080 inscribe --fee-rate 1 --file examples/minimal-regtest/build/assets/eyes-blue.svg
npm run example:set -- eyesBlue <INSCRIPTION_ID>

ord --regtest wallet --server-url http://127.0.0.1:8080 inscribe --fee-rate 1 --file examples/minimal-regtest/build/assets/eyes-green.svg
npm run example:set -- eyesGreen <INSCRIPTION_ID>

ord --regtest wallet --server-url http://127.0.0.1:8080 inscribe --fee-rate 1 --file examples/minimal-regtest/build/assets/hat.svg
npm run example:set -- hat <INSCRIPTION_ID>

ord --regtest wallet --server-url http://127.0.0.1:8080 inscribe --fee-rate 1 --file examples/minimal-regtest/build/assets/unrevealed.svg
npm run example:set -- unrevealed <INSCRIPTION_ID>
```

## 4. Inscribe the runtime dependencies

```bash
ord --regtest wallet --server-url http://127.0.0.1:8080 inscribe --fee-rate 1 --file examples/minimal-regtest/build/runtime/ordjs.js
npm run example:set -- ordjs <INSCRIPTION_ID>

ord --regtest wallet --server-url http://127.0.0.1:8080 inscribe --fee-rate 1 --file examples/minimal-regtest/build/runtime/imageRenderer.js
npm run example:set -- imageRenderer <INSCRIPTION_ID>

ord --regtest wallet --server-url http://127.0.0.1:8080 inscribe --fee-rate 1 --file examples/minimal-regtest/build/runtime/handler.js
npm run example:set -- handler <INSCRIPTION_ID>
```

Regenerate the files that embed those IDs:

```bash
npm run example:build
npm run example:validate-files
```

## 5. Inscribe Main

```bash
ord --regtest wallet --server-url http://127.0.0.1:8080 inscribe --fee-rate 1 --file examples/minimal-regtest/build/runtime/main.js
npm run example:set -- main <MAIN_INSCRIPTION_ID>
```

Run the build again. This generates `item-1.html` and `item-2.html` with the correct Main inscription ID.

```bash
npm run example:build
```

## 6. Create Settings as Main child 0

The parent must already be in the ord wallet when a child is created.

```bash
ord --regtest wallet --server-url http://127.0.0.1:8080 inscribe --fee-rate 1 --parent <MAIN_INSCRIPTION_ID> --file examples/minimal-regtest/build/parents/settings.json

npm run example:set -- settings <SETTINGS_INSCRIPTION_ID>
```

Do not create any unrelated Main child before Settings.

## 7. Create the NFT HTML Parent as Settings child 0

```bash
ord --regtest wallet --server-url http://127.0.0.1:8080 inscribe --fee-rate 1 --parent <SETTINGS_INSCRIPTION_ID> --file examples/minimal-regtest/build/parents/nft-html-parent.json

npm run example:set -- nftHtmlParent <NFT_HTML_PARENT_INSCRIPTION_ID>
```

## 8. Create Config v1

```bash
ord --regtest wallet --server-url http://127.0.0.1:8080 inscribe --fee-rate 1 --parent <SETTINGS_INSCRIPTION_ID> --file examples/minimal-regtest/build/runtime/config.js

npm run example:set -- configV1 <CONFIG_INSCRIPTION_ID>
```

Settings now has this order:

```text
Child 0 → NFT HTML Parent
Child 1 → Config v1 (active absolute last child)
```

## 9. Create the two Attributes Parents

Item #1 must become Main child 1:

```bash
ord --regtest wallet --server-url http://127.0.0.1:8080 inscribe --fee-rate 1 --parent <MAIN_INSCRIPTION_ID> --file examples/minimal-regtest/build/parents/item-1-attributes-parent.json

npm run example:set -- item1AttributesParent <INSCRIPTION_ID>
```

Item #2 must become Main child 2:

```bash
ord --regtest wallet --server-url http://127.0.0.1:8080 inscribe --fee-rate 1 --parent <MAIN_INSCRIPTION_ID> --file examples/minimal-regtest/build/parents/item-2-attributes-parent.json

npm run example:set -- item2AttributesParent <INSCRIPTION_ID>
```

## 10. Inscribe the initial item states

```bash
ord --regtest wallet --server-url http://127.0.0.1:8080 inscribe --fee-rate 1 --parent <ITEM_1_ATTRIBUTES_PARENT_ID> --file examples/minimal-regtest/build/states/item-1-v1.js

npm run example:set -- item1StateV1 <INSCRIPTION_ID>
```

```bash
ord --regtest wallet --server-url http://127.0.0.1:8080 inscribe --fee-rate 1 --parent <ITEM_2_ATTRIBUTES_PARENT_ID> --file examples/minimal-regtest/build/states/item-2-v1.js

npm run example:set -- item2StateV1 <INSCRIPTION_ID>
```

## 11. Inscribe the NFT HTML items

Both item HTML inscriptions are children of the NFT HTML Parent. Their child order is not used to resolve attributes because their direct Item IDs are embedded in the HTML.

```bash
ord --regtest wallet --server-url http://127.0.0.1:8080 inscribe --fee-rate 1 --parent <NFT_HTML_PARENT_INSCRIPTION_ID> --file examples/minimal-regtest/build/items/item-1.html

npm run example:set -- item1Html <INSCRIPTION_ID>
```

```bash
ord --regtest wallet --server-url http://127.0.0.1:8080 inscribe --fee-rate 1 --parent <NFT_HTML_PARENT_INSCRIPTION_ID> --file examples/minimal-regtest/build/items/item-2.html

npm run example:set -- item2Html <INSCRIPTION_ID>
```

## 12. Validate and open the collection

Validate the live parent/child tree through the local ord server:

```bash
npm run example:validate-tree
```

Open the items:

```text
http://127.0.0.1:8080/content/<ITEM_1_HTML_INSCRIPTION_ID>
http://127.0.0.1:8080/content/<ITEM_2_HTML_INSCRIPTION_ID>
```

## 13. Prove mutability

Publish Item #1 state v2 as a new child of the same Attributes Parent:

```bash
ord --regtest wallet --server-url http://127.0.0.1:8080 inscribe --fee-rate 1 --parent <ITEM_1_ATTRIBUTES_PARENT_ID> --file examples/minimal-regtest/build/states/item-1-v2.js

npm run example:set -- item1StateV2 <INSCRIPTION_ID>
```

Mine one block and reload Item #1. Main resolves the new absolute last child, so the item changes without editing its HTML inscription, Main, or any previous state.

## 14. Prove Config mutability

Append Config v2 to the same Settings Parent. This version sets `reveal: false`, so every item temporarily displays the shared unrevealed inscription.

```bash
ord --regtest wallet --server-url http://127.0.0.1:8080 inscribe --fee-rate 1 --parent <SETTINGS_INSCRIPTION_ID> --file examples/minimal-regtest/build/runtime/config-v2-unrevealed.js

npm run example:set -- configV2Unrevealed <INSCRIPTION_ID>
```

Mine one block and reload both item HTML inscriptions. Because Config v2 is now the absolute last Settings child, both items should display the unrevealed image.

Append Config v3 to restore revealed rendering:

```bash
ord --regtest wallet --server-url http://127.0.0.1:8080 inscribe --fee-rate 1 --parent <SETTINGS_INSCRIPTION_ID> --file examples/minimal-regtest/build/runtime/config-v3-revealed.js

npm run example:set -- configV3Revealed <INSCRIPTION_ID>
```

Mine one block, reload the items and run the validator again:

```bash
npm run example:validate-tree
```

The history now remains on-chain as:

```text
Settings
├── Child 0: NFT HTML Parent
├── Child 1: Config v1 (revealed)
├── Child 2: Config v2 (unrevealed)
└── Child 3: Config v3 (revealed, active)
```

## Important

- Regtest inscription IDs are not Mainnet inscription IDs.
- Repeat the dependency-first build process for Mainnet.
- Main must be finalized and tested before it is inscribed.
- Parent/child relationships cannot be attached later.
- Never use Bitcoin Core wallet spending commands on an ord wallet without understanding sat control.
