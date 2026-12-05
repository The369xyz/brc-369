# BRC-369 Specification v1.0

**Published by The369 · Official website:** [brc.the369.xyz](https://brc.the369.xyz)

## 1. Scope

BRC-369 defines a Bitcoin Ordinals parent/child tree for on-chain collection discovery, append-only state resolution and branch-level update authority. It intentionally does not force one Handler signature, Renderer, art format, attribute schema or application type.

The words **MUST**, **MUST NOT**, **SHOULD**, **SHOULD NOT** and **MAY** are normative.

## 2. Terms

- **Main**: the immutable inscription that bootstraps the collection runtime.
- **Upper Root**: an optional project-level parent above Main.
- **Settings Parent**: Main child index `0`.
- **NFT HTML Parent**: Settings child index `0`; its children are collection item HTML inscriptions.
- **Config**: an on-chain configuration inscription.
- **State Parent**: an inscription whose children are append-only state versions.
- **Active State**: the absolute last child of a State Parent.
- **Item ID**: the identifier used by Main or Handler to resolve an item state.
- **Reference Implementation**: the starter source under `protocol/`; it demonstrates the specification but does not restrict custom implementations.

## 3. Required tree positions

1. A BRC-369 deployment MUST have one Main inscription.
2. Main child index `0` MUST be the Settings Parent.
3. Settings child index `0` MUST be the NFT HTML Parent.
4. The direct children of the NFT HTML Parent MUST be treated as collection item inscriptions.
5. An Upper Root MAY exist above Main, but is not required by BRC-369.

## 4. Main

1. Main becomes immutable when inscribed.
2. Main MAY use any deterministic runtime contract selected by the developer before deployment.
3. Main MAY load OrdJS or another compatible child resolver.
4. Main MAY call a custom Handler using any name or signature.
5. Main MUST be fully tested before inscription because its code cannot be edited later.
6. Any future Config, Handler, Renderer or state flexibility MUST already be supported by the deployed Main.

## 5. Settings and Config resolution

1. Settings child `0` is permanently reserved for the NFT HTML Parent.
2. Config versions are appended as later direct children of Settings.
3. The absolute last child of Settings is the active Config.
4. A broken active Config MUST NOT be skipped automatically.
5. A broken Config is corrected by appending a newer Config child.
6. Discovery metadata MAY be absent while the NFT runtime still functions correctly.

## 6. Item HTML inscriptions

1. Every direct child of the NFT HTML Parent is a collection item inscription.
2. Child order under the NFT HTML Parent is not required to match Item ID order.
3. An item HTML SHOULD carry a direct Item ID because it enables direct state resolution.
4. The reference HTML loads Main from `/content/<MAIN_INSCRIPTION_ID>`.
5. An implementation MAY use another deterministic way to identify an item if its immutable Main supports it.

## 7. Active state rule

1. The active state of a State Parent is its absolute last child in canonical child order.
2. State changes are append-only.
3. Previous states remain on-chain.
4. Implementations MUST NOT automatically fall back to an older child when the latest child is broken.
5. Recovery is performed by publishing a newer child.

## 8. Reference attribute modes

### 8.1 Separate attributes

The reference mapping is:

```text
Main child 0 → Settings
Main child N → Attributes Parent for Item ID N
```

Item IDs begin at `1` and SHOULD be sequential in this reference profile. The absolute last child of each item Attributes Parent is the active item state.

A custom immutable Main and Handler MAY define another deterministic mapping.

### 8.2 Shared attributes

The reference topology uses Main child `1` as one Shared Attributes Parent. Its absolute last child is the active shared dataset.

The example dataset uses:

```js
window.inscriptions = [
  /* reusable layer inscription IDs */
];
window.collections = {
  1: [0, 1, 4],
  2: [0, 2, 5],
};
```

A custom Handler MAY use another shared data schema.

### 8.3 Mode changes

The `mode` value can technically be changed by appending a new Config, but the Main child topology is already built for the deployed mode. Changing only the Config mode does not migrate the tree and normally breaks item resolution. A later Config can restore the correct mode.

## 9. Runtime code and assets

1. A deployment claiming to be fully on-chain MUST load every required code file, attribute file and media asset from inscriptions.
2. Handler, Renderer and additional runtime scripts MAY be changed through a newer Config when Main loads them from Config.
3. A deployment MAY reuse an existing OrdJS inscription, inscribe OrdJS again, or use another compatible resolver.
4. The protocol does not require Canvas. A Renderer MAY produce images, SVG, animation, interactive art, games or other output.
5. Runtime script loading order SHOULD be deterministic.

## 10. Authority

1. The holder of a parent inscription controls the ability to create the next child of that branch.

2. Different branches MAY be held by different wallets or governance arrangements.

3. A branch MAY remain creator-controlled or be transferred to an item owner.

4. A branch MAY be permanently closed by making the controlling parent provably unspendable.

5. Social or symbolic authority revocation SHOULD NOT be described as cryptographically equivalent to a provably unspendable output.

6. A deployment claiming that a branch is permanently frozen MUST burn the controlling parent inscription using an Ordinals-recognized burn. Burning the active child alone MUST NOT be treated as authority revocation.

7. A deployment claiming that the entire collection is permanently frozen MUST permanently close:
   - the Settings Parent;
   - the NFT HTML Parent;
   - every item Attributes Parent in `separate-attributes` mode; or
   - the Shared Attributes Parent in `shared-attributes` mode.

8. The Main inscription MUST NOT be included in the BRC-369 collection-freeze procedure.

## 11. Deployment and validation

1. A developer SHOULD complete a full deployment on Bitcoin Regtest before Mainnet.
2. The Regtest test SHOULD include at least one item-state update and one Config update.
3. A deployment validator SHOULD verify the reserved child positions and the existence of active states.
4. Regtest inscription IDs MUST NOT be used as Mainnet dependency IDs.
5. Parent/child relationships MUST be declared when a child is created and cannot be added retroactively.

## 12. Marketplace scope

Marketplace integration is outside BRC-369. For a parent-based collection workflow, a deployer MAY provide the NFT HTML Parent inscription ID, whose direct children are the collection items.

## 13. Conformance

A deployment conforms to the BRC-369 core tree when it satisfies Sections 3, 5, 6 and 7.

A deployment using the reference source under `protocol/` is a **reference-profile implementation**, not the only conforming implementation.

AkuAku is the first live example known to The369 and is documented separately under `examples/akuaku/`.
