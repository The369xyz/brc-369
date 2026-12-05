<p align="center">
  <img src="assets/brand/brc-369-logo.png" width="180" alt="BRC-369 logo">
</p>

# BRC-369

**A protocol for fully on-chain, dynamic and upgradeable NFT collections on Bitcoin Ordinals.**

**Official BRC-369 website:** [brc.the369.xyz](https://brc.the369.xyz)

**Publisher:** The369 · **Public protocol repository:** [The369xyz/brc-369](https://github.com/The369xyz/brc-369)

**Live reference implementation:** [AkuAku](https://the369.xyz/) · [Inscription map and evidence](examples/akuaku/README.md)

BRC-369 uses Ordinals parent/child relationships as a collection tree and an append-only state system. An immutable Main inscription resolves the latest on-chain Config and item state, loads developer-defined code and produces the final NFT output.

<p align="center">
  <img src="assets/diagrams/01-core-tree.svg" alt="BRC-369 core tree">
</p>

## Bitcoin (BTC) Ordinals protocol identity

This BRC-369 is The369's open application-layer architecture for dynamic and upgradeable collections using native Bitcoin Ordinals parent/child provenance and recursive inscription content. It does not introduce a token, a separate blockchain, or a change to Bitcoin consensus. Existing inscriptions remain immutable; an implementation resolves newer state by appending children to the controlling parent.

This is distinct from the unrelated [BSV BRC-369 keyed-content and conditional-key-release specification](https://github.com/bsv-blockchain/BRCs/blob/master/peer-to-peer/0369.md).

Read the [v1.0 specification](SPECIFICATION.md), [FAQ](docs/11-faq.md) and [official documentation](https://brc.the369.xyz/). The [dated AkuAku observation](examples/akuaku/evidence/2026-12-05.json) documents the publisher's scoped public Ordinals index checks, not independent conformance certification.

## Why use BRC-369?

A collection can reuse high-quality on-chain layers, code and data instead of repeatedly inscribing one large final image for every item. Selected branches can evolve over time without editing or deleting any previous inscription.

Possible applications include:

- evolving or seasonal artwork;
- global and per-item reveals;
- game characters and progression;
- inventories and equipment;
- owner-controlled or creator-controlled traits;
- replaceable renderers and application logic;
- fully on-chain interactive experiences.

<p align="center">
  <img src="assets/diagrams/06-capabilities.svg" alt="BRC-369 capabilities">
</p>

## Fastest developer path

A new developer should follow this order:

1. Read the [architecture](docs/01-architecture.md).
2. Run the complete [Regtest quickstart](docs/00-regtest-quickstart.md).
3. Use [`protocol/`](protocol/README.md) as the clean starter code.
4. Review [`examples/minimal-regtest/`](examples/minimal-regtest/README.md) as the full build tutorial.
5. Review [`examples/akuaku/`](examples/akuaku/README.md) only as the first live example.

<p align="center">
  <img src="assets/diagrams/08-regtest-workflow.svg" alt="BRC-369 Regtest workflow">
</p>

## Required tree

```text
Main (immutable)
├── Child 0: Settings Parent
│   ├── Child 0: NFT HTML Parent
│   │   ├── Item HTML #1
│   │   ├── Item HTML #2
│   │   └── Item HTML #N
│   ├── Config v1
│   ├── Config v2
│   └── Absolute Last Child: Active Config
│
├── Child 1: Item #1 Attributes Parent   [separate mode]
│   └── Absolute Last Child: Active Item #1 Attributes
├── Child 2: Item #2 Attributes Parent
│   └── Absolute Last Child: Active Item #2 Attributes
└── Child N: Item #N Attributes Parent
    └── Absolute Last Child: Active Item #N Attributes
```

An optional Upper Root may sit above Main. AkuAku uses one, but BRC-369 does not require it.

## Repository layout

```text
protocol/                    Clean reference starter code
examples/minimal-regtest/    Complete two-item Regtest tutorial
examples/akuaku/             First live implementation, kept separate
assets/diagrams/             Exact SVG and PNG diagrams
docs/                        Protocol and deployment documentation
tools/README.md              Developer-helper manual
tools/brc369.mjs             Build and validation helper
```

## Developer commands

```bash
npm run example:status
npm run example:build
npm run example:set -- <key> <inscription-id>
npm run example:validate-files
npm run example:validate-tree
npm run example:reset -- --yes
npm run check
npm test
# Historical release manifest comparison (differences expected on updated main):
npm run check:release-manifest
```

The helper never broadcasts transactions or controls a wallet. It records IDs, builds template files and validates the generated deployment. Read the complete [developer-helper manual](tools/README.md).

## Core design rules

- Main is immutable after inscription.
- Main child `0` is Settings.
- Settings child `0` is the NFT HTML Parent.
- The absolute last child of Settings is the active Config.
- The absolute last child of any state parent is the active state.
- A broken state is fixed by adding a newer child; there is no automatic fallback.
- Parent control determines who may append the next state.
- Main, Handler, Renderer and schemas may be customized before deployment.
- Handler, Renderer and other dependencies may be replaced later through a new Config if Main was designed to load them from Config.

## Marketplace listing

Marketplace integration is outside the protocol. For an existing parent-based collection workflow, provide the **NFT HTML Parent inscription ID**; its direct children are the collection items.

## Status and license

BRC-369 v1.0.0 is the initial public specification and reference implementation by **The369**. AkuAku is included as the first live implementation example. The repository is available under the [MIT License](LICENSE). See [TESTING.md](TESTING.md) for regression and deployment-validation guidance. The v1.0.0 tag remains the historical release; editorial and development-tooling maintenance on `main` does not change the protocol version. See [checkout integrity](WORKTREE-INTEGRITY.md).
