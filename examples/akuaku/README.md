# AkuAku — first live BRC-369 example

BRC-369 official website: [brc.the369.xyz](https://brc.the369.xyz)

AkuAku is the first live collection known to The369 built with the architecture later formalized as BRC-369 for Bitcoin (BTC) Ordinals. [Project website](https://the369.xyz/) · [Official protocol documentation](https://brc.the369.xyz/docs/akuaku/).

![AkuAku deployment](../../assets/diagrams/07-akuaku-example.svg)

AkuAku uses an optional Upper Root. Its Main is the first child of that Upper Root. It uses the `separate-attributes` reference mapping, where Item ID `N` resolves to Main child index `N`.

The example is intentionally concise. BRC-369 does not require AkuAku's image categories, eyebrow settings, Canvas implementation or optional Upper Root.

## Item #1

```text
HTML #1 carries id="1"
→ Main child 1
→ Attributes Parent #1
→ absolute last child
→ Active Attributes #1
→ Handler + Image Renderer
→ final 1920 × 1920 output
```

- [`deployment.json`](deployment.json) contains the live inscription map.
- [`live/`](live/) contains a readable reconstruction of the deployed source using the known inscription IDs.
- [`original-source/`](original-source/) preserves the source archive supplied by The369.

## Public inscription references

The IDs below are the recorded deployment map. The active IDs refer to the dated observation, not guaranteed future state.

| Role | Bitcoin Ordinals inscription |
| --- | --- |
| upperRoot | [2de5096dacbd98a5b6aa4fead3eafd91fc0a6d5f8dc0a91a05d6f97cb48282e2i0](https://ordinals.com/inscription/2de5096dacbd98a5b6aa4fead3eafd91fc0a6d5f8dc0a91a05d6f97cb48282e2i0) |
| main | [87a41dc96cb59e03028c6cf77d1d2474b9c82aff5bb84269ebf23436f0e0fd93i0](https://ordinals.com/inscription/87a41dc96cb59e03028c6cf77d1d2474b9c82aff5bb84269ebf23436f0e0fd93i0) |
| settings | [1d80fb12ebb955d5638badd7c9eb48a4a45cd3737b6eccaeda6a2c5dcf958752i0](https://ordinals.com/inscription/1d80fb12ebb955d5638badd7c9eb48a4a45cd3737b6eccaeda6a2c5dcf958752i0) |
| nftHtmlParent | [c2d847facbeb4b0b1df60db0f5ee753899c013a2180bd2eb7b2e0a075a9ea866i0](https://ordinals.com/inscription/c2d847facbeb4b0b1df60db0f5ee753899c013a2180bd2eb7b2e0a075a9ea866i0) |
| activeConfig | [d80462432bedce88998b186d1d1b0d705c21cbb9b90b0a372c176956d55a435ci0](https://ordinals.com/inscription/d80462432bedce88998b186d1d1b0d705c21cbb9b90b0a372c176956d55a435ci0) |
| ordjs | [d8e94f16c13d21795f7d1418ae6dc3a770ce1ccab6f3f823c110184c4c0e5631i0](https://ordinals.com/inscription/d8e94f16c13d21795f7d1418ae6dc3a770ce1ccab6f3f823c110184c4c0e5631i0) |
| handler | [d8e94f16c13d21795f7d1418ae6dc3a770ce1ccab6f3f823c110184c4c0e5631i2](https://ordinals.com/inscription/d8e94f16c13d21795f7d1418ae6dc3a770ce1ccab6f3f823c110184c4c0e5631i2) |
| imageRenderer | [d8e94f16c13d21795f7d1418ae6dc3a770ce1ccab6f3f823c110184c4c0e5631i1](https://ordinals.com/inscription/d8e94f16c13d21795f7d1418ae6dc3a770ce1ccab6f3f823c110184c4c0e5631i1) |
| unrevealedImage | [030af790f31ef793c4af10e64ace040e62302d8a2d127ab0c83aec7feadc4a5di0](https://ordinals.com/inscription/030af790f31ef793c4af10e64ace040e62302d8a2d127ab0c83aec7feadc4a5di0) |
| item1.html | [9fc47d2f932d74b733029ff5637201cbe34443ad17280acb75ab1999f242c835i0](https://ordinals.com/inscription/9fc47d2f932d74b733029ff5637201cbe34443ad17280acb75ab1999f242c835i0) |
| item1.attributesParent | [223f99c5ee87962a4dee33db6fd7e473168e2b36a7fb1bb91b19d5afb806c920i0](https://ordinals.com/inscription/223f99c5ee87962a4dee33db6fd7e473168e2b36a7fb1bb91b19d5afb806c920i0) |
| item1.activeAttributes | [06458c25505a4197cd346ae843aa0814e458c0145caa3583f5c00f1166f10178i0](https://ordinals.com/inscription/06458c25505a4197cd346ae843aa0814e458c0145caa3583f5c00f1166f10178i0) |

## Publisher observation — 5 December 2026

The public Ordinals index at reported block height 978924 returned all 12 recorded IDs. Seven tested parent/child relationships matched, including the reserved child positions and last-child state for Config and Item #1. The NFT HTML Parent had nine direct children. Eight served inscription contents were retrieved and hashed; the readable source examples are reconstructions and are not uniformly byte-identical to served content.

- [Machine-readable evidence snapshot](evidence/2026-12-05.json) (same bytes as the [published website evidence](https://brc.the369.xyz/evidence/akuaku-2026-12-05.json)).
- [Official Ordinal Theory Handbook — recursion](https://docs.ordinals.com/inscriptions/recursion.html).

This is a dated, scoped publisher observation of a public index. It does not establish independent Bitcoin consensus or raw witness validation, full collection conformance, current parent control, or successful rendering of every item.
