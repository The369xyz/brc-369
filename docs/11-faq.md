# BRC-369 frequently asked questions

BRC-369 is an open protocol architecture for dynamic Bitcoin (BTC) Ordinals collections. It defines a native parent/child tree, append-only state resolution and branch-level update authority. This FAQ explains v1.0; the [normative specification](https://brc.the369.xyz/docs/specification/) is authoritative if a summary is ambiguous.

## What makes a BRC-369 collection dynamic?

A developer inscribes immutable code and publishes new Config or state versions as children of the appropriate controlling parent. The absolute last child in canonical child order becomes active. Older children remain on Bitcoin. No existing inscription is edited or replaced. See [State and authority](https://brc.the369.xyz/docs/state-and-authority/).

## Which inscriptions define the collection?

Main is the immutable runtime entrypoint. Its child at index `0` is the Settings Parent, whose child at index `0` is the NFT HTML Parent. The direct children of the NFT HTML Parent are the collection items. An Upper Root above Main is optional. Config versions are appended under Settings after the NFT HTML Parent. See [Architecture](https://brc.the369.xyz/docs/architecture/).

## What is the difference between separate and shared attributes?

In the separate-attributes reference profile, Main child `N` is the Attributes Parent for Item ID `N`, starting at `1`. Each item has its own update branch. In the shared-attributes reference profile, Main child `1` is one Shared Attributes Parent whose active dataset provides item state. Custom deterministic mappings and schemas are possible where supported by the immutable Main. See [Attribute modes](https://brc.the369.xyz/docs/attribute-modes/).

## Can a collection upgrade its renderer or runtime?

Only within the flexibility already implemented by Main before inscription. A newer Config can select new Handler, Renderer or additional runtime scripts if Main supports loading those fields. Main itself is immutable. Changing the mode field alone does not migrate the existing parent/child topology. See [Configuration](https://brc.the369.xyz/docs/configuration/) and [Rendering](https://brc.the369.xyz/docs/rendering/).

## Who can update an item or a collection?

The holder of the controlling parent inscription controls the ability to create its next child. Different branches can be held by different wallets. Holding an item HTML inscription alone does not automatically grant control over its state parent. See [State and authority](https://brc.the369.xyz/docs/state-and-authority/).

## What happens if the newest state or Config is invalid?

An implementation must not silently fall back to an older child. The latest child remains the selected state or Config, even when broken. Recovery requires appending a corrected child while the corresponding authority remains available. See [Specification sections 5 and 7](https://brc.the369.xyz/docs/specification/).

## How can a BRC-369 collection become permanently final?

A branch is permanently closed by an Ordinals-recognized burn of its controlling parent, not by burning its active child. Full collection finalization requires closing Settings, the NFT HTML Parent and all applicable attribute parents. Main is not part of this freeze procedure. Burning is irreversible; verify the final state and rehearse on Regtest first. See [Freezing and finalization](https://brc.the369.xyz/docs/freezing-and-finalization/).

## Is BRC-369 fully on-chain, and does it require a specific art format?

A deployment claiming to be fully on-chain must load all required code, attributes and media from inscriptions. BRC-369 itself specifies the tree, state and authority model rather than a mandatory art format, Handler signature or Renderer. Canvas, SVG and other deterministic output formats are possible. See [Specification section 9](https://brc.the369.xyz/docs/specification/).

## Does BRC-369 require a token, marketplace or separate blockchain?

No. It uses Bitcoin Ordinals and does not define a token or a marketplace integration. A marketplace using parent-based collection discovery may use the NFT HTML Parent inscription ID, but marketplace recognition is outside the standard. See [Marketplace scope](https://brc.the369.xyz/docs/marketplace-scope/).

## How can developers test BRC-369 before Mainnet?

Use the [Regtest quickstart](https://brc.the369.xyz/docs/regtest-quickstart/) and the [complete two-item example](https://brc.the369.xyz/docs/minimal-regtest/). Validate the reserved child positions, active states, an item update and a Config update. Regtest inscription IDs must never be reused as Mainnet dependencies.

## What is AkuAku?

[AkuAku](https://brc.the369.xyz/docs/akuaku/) is the first live example known to The369 of the architecture later formalized as BRC-369. Its particular attribute schema, Canvas renderer and optional Upper Root are not mandatory for other deployments. The example documentation includes its published inscription map; it is not an independent audit of every on-chain dependency.

## Is this the same BRC-369 as the BSV specification?

No. This documentation covers The369's BRC-369 architecture for Bitcoin (BTC) Ordinals, not the unrelated [BSV keyed-content and conditional-key-release specification](https://github.com/bsv-blockchain/BRCs/blob/master/peer-to-peer/0369.md). Use the [official protocol website](https://brc.the369.xyz/) and [public source repository](https://github.com/The369xyz/brc-369) to identify this project.
