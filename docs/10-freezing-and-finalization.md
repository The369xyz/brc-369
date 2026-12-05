# Freezing and finalization

Official website: [brc.the369.xyz](https://brc.the369.xyz)

![Freezing and finalization](../assets/diagrams/10-freezing-and-finalization.svg)

## Purpose

BRC-369 branches are append-only. A new Config or state is published as a new child of the parent that controls that branch, and the absolute last child is active.

A branch is **frozen** only when no future child can be created under its controlling parent. Publishing a child called `final`, announcing that updates have ended, or burning the active child does not freeze the branch.

BRC-369 uses the Ordinals burn mechanism to permanently close a branch. The exact construction and execution of the burn transaction are outside the BRC-369 specification and must follow the current official Ordinals documentation.

Official reference: [Ordinals Handbook — Burning](https://docs.ordinals.com/inscriptions/burning.html)

## Core rule

To permanently finalize one BRC-369 branch:

1. Publish the intended final child under the controlling parent.
2. Confirm that it is the absolute last child.
3. Verify the resulting runtime output and record the relevant inscription IDs.
4. Burn the **controlling parent inscription** using the Ordinals burn mechanism.
5. Wait for confirmation and verify that `ord` marks the parent inscription as burned.

After the parent is burned:

- the existing parent and children remain recorded on Bitcoin;
- the existing child history is unchanged;
- the absolute last existing child remains the active BRC-369 state;
- no later child can be created through that burned parent.

## Burn the parent, not the active child

The authority to publish the next child belongs to the parent branch.

```text
State Parent
├── State v1
├── State v2
└── State v3  ← final active child
```

To freeze this branch, burn `State Parent` after verifying `State v3`.

Burning `State v3` alone does **not** close the branch. If `State Parent` remains controlled, another child can still be appended and become active.

## What to burn

| What must become permanent                     | Controlling inscription to burn   | Result                                                                    |
| ---------------------------------------------- | --------------------------------- | ------------------------------------------------------------------------- |
| Config and runtime selection                   | **Settings Parent**               | No newer Config can be appended. The last existing Config remains active. |
| Collection item set / direct NFT HTML children | **NFT HTML Parent**               | No additional item HTML inscription can be added as a direct child.       |
| One item in `separate-attributes` mode         | **That item's Attributes Parent** | That item's last existing state becomes permanent.                        |
| Every item in `separate-attributes` mode       | **Every item Attributes Parent**  | No item can receive a newer per-item state.                               |
| Shared dataset in `shared-attributes` mode     | **Shared Attributes Parent**      | The last shared dataset becomes permanent.                                |

The `Main` inscription is not part of the BRC-369 collection-freeze burn checklist.

## Full-collection freeze

A project should not claim that the entire BRC-369 collection is permanently frozen unless every protocol branch that can still change Config, item supply, or attribute state has been closed.

### Separate attributes mode

For a full collection freeze, burn:

1. `Settings Parent`;
2. `NFT HTML Parent`;
3. every item `Attributes Parent`.

This permanently fixes:

- the active Config and runtime selection;
- the direct NFT HTML item set;
- the active state of every existing item.

### Shared attributes mode

For a full collection freeze, burn:

1. `Settings Parent`;
2. `NFT HTML Parent`;
3. `Shared Attributes Parent`.

This permanently fixes:

- the active Config and runtime selection;
- the direct NFT HTML item set;
- the active shared attribute dataset.

## Partial freeze

A deployment may intentionally freeze only part of the collection. The public statement must identify the exact branches that were burned.

Examples:

- Burning `Settings Parent` freezes Config selection, but item states may remain mutable.
- Burning one item Attributes Parent freezes only that item.
- Burning all item Attributes Parents freezes per-item state, but Config may remain mutable while `Settings Parent` is controlled.
- Burning `NFT HTML Parent` freezes the direct item set, but it does not freeze Config or attribute state.

Use precise wording such as:

> Config authority is permanently frozen. Item attribute branches remain mutable.

or:

> The collection is fully frozen: Settings Parent, NFT HTML Parent, and all item Attributes Parents have been burned.

For shared mode:

> The collection is fully frozen: Settings Parent, NFT HTML Parent, and Shared Attributes Parent have been burned.

## What does not need to be burned

The `Main` inscription does not need to be burned to freeze the BRC-369 collection.

Runtime files and assets such as Handler, Renderer, OrdJS, image layers, and historical Config or state children are immutable inscriptions already.

They do not need to be burned merely to freeze BRC-369 state. Their effective use is controlled by the active Config and state branches.

Do not burn the final Config or final state as a substitute for burning its parent.

## Ordinals burn requirements

The official Ordinals Handbook states that an inscription is burned by spending it to a script pubkey beginning with `OP_RETURN`. Sending an inscription to a so-called burn address is not recognized by `ord` as a burn.

BRC-369 intentionally does not duplicate wallet commands or transaction-construction instructions. Developers must use the current Ordinals documentation and tooling for the network and `ord` version they operate.

Official references:

- [Ordinals Handbook — Burning](https://docs.ordinals.com/inscriptions/burning.html)
- [Ordinals Handbook — Parent-Child Inscriptions](https://docs.ordinals.com/guides/wallet.html#parent-child-inscriptions)

## Finalization checklist

Before burning any controlling parent:

- [ ] The intended final child has been confirmed on-chain.
- [ ] The intended final child is the absolute last child of its parent.
- [ ] The collection renders correctly through the NFT HTML inscriptions.
- [ ] No unresolved Config, Handler, Renderer, asset, or state dependency remains.
- [ ] The correct parent inscription ID has been independently verified.
- [ ] The freeze plan identifies every branch that should remain mutable or become permanent.
- [ ] The process has been rehearsed on Regtest.
- [ ] The deployer understands that burning is irreversible.

After burning:

- [ ] The burn transaction is confirmed.
- [ ] The parent's inscription page shows the burned status recognized by `ord`.
- [ ] The final child remains resolvable and renders correctly.
- [ ] The burned parent IDs and burn transaction IDs are publicly recorded.
- [ ] Any public claim of being frozen accurately lists the closed branches.

## Important warning

Burning a controlling parent is irreversible. A mistake cannot be repaired by appending another child because the authority required to create that child has been permanently destroyed.

Always publish and verify the final child **before** burning its parent.
