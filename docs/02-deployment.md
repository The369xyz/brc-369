# Mainnet deployment order

![Deployment order](../assets/diagrams/02-deployment-order.svg)

This document describes the general order. First complete the exact [Regtest quickstart](00-regtest-quickstart.md). Parent/child relationships cannot be attached retroactively, so tree order mistakes require a new deployment.

## 1. Freeze the implementation plan

Before inscribing anything, define:

- selected attribute topology;
- Main behavior and Handler contract;
- all runtime dependencies;
- Config fields;
- item-ID mapping;
- update authority for every parent;
- expected collection supply;
- failure and recovery behavior.

## 2. Prepare and test all files

Prepare:

- reusable image, audio or data assets;
- OrdJS or another child resolver;
- Renderer;
- Handler;
- optional extra scripts;
- Config;
- Main;
- separate or shared attribute files;
- one HTML entrypoint for each item;
- small parent inscriptions for Settings, NFT HTML Parent and state parents.

Run the entire flow on Regtest, including at least one Config update and one item-state update.

## 3. Inscribe dependency-first

Inscribe files whose IDs must be embedded into later files:

1. reusable layers and assets;
2. OrdJS or resolver;
3. Renderer;
4. Handler;
5. additional runtime scripts;
6. unrevealed or fallback assets.

Use the returned Mainnet inscription IDs to build the final Config and Main. Regtest IDs must never be copied into Mainnet files.

## 4. Inscribe Main

1. Optionally inscribe an Upper Root.
2. Inscribe Main as child `0` of the Upper Root, or inscribe Main without an Upper Root.
3. Record the Main inscription ID and generate every item HTML from it.

Main is immutable after inscription.

## 5. Create Settings as Main child 0

Inscribe Settings with Main as its parent. This must be the first direct Main child.

```text
Main
└── Child 0: Settings
```

Do not create any unrelated Main child first.

## 6. Build the Settings branch

1. Inscribe the NFT HTML Parent as Settings child `0`.
2. Inscribe Config v1 as the next Settings child.
3. Append future Config versions to the same Settings parent.

```text
Settings
├── Child 0: NFT HTML Parent
└── Child 1: Config v1  ← active
```

The absolute last Settings child is always active.

## 7. Build the state branches

### Separate-attributes reference profile

Create direct Main children in item-ID order:

```text
Main child 1 → Item #1 Attributes Parent
Main child 2 → Item #2 Attributes Parent
...
Main child N → Item #N Attributes Parent
```

Then inscribe the initial state as the first child of each Attributes Parent.

### Shared-attributes reference profile

Create Main child `1` as the Shared Attributes Parent, then inscribe the initial shared dataset as its first child.

## 8. Inscribe item HTML files

Each item HTML is a child of the NFT HTML Parent:

```html
<script id="1" src="/content/MAIN_INSCRIPTION_ID"></script>
```

The child order under the NFT HTML Parent does not need to match item ID order when each HTML embeds a direct Item ID.

## 9. Validate before listing

Verify:

- Main child `0` is Settings;
- Settings child `0` is the NFT HTML Parent;
- the absolute last Settings child is the intended Config;
- every required state parent is at the expected Main child index;
- every state parent has at least one child;
- every item HTML loads the correct Main;
- every item renders through an ord server with no external dependency.

## 10. Update later

- New Config: append a child to Settings.
- New item state: append a child to the item's Attributes Parent.
- New shared state: append a child to the Shared Attributes Parent.

The new absolute last child becomes active. A broken latest state is repaired by appending another child, not by deleting history or falling back automatically.
