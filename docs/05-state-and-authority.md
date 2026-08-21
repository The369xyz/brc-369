# State and authority

![State and authority](../assets/diagrams/05-state-authority.svg)

## Append-only updates

No inscription is edited or deleted. A new version is published as a new child of the relevant parent.

```text
State Parent
├── State v1
├── State v2
└── State v3  ← active absolute last child
```

A broken state remains part of history and is fixed by adding a newer child. BRC-369 does not automatically fall back to an older state.

## Branch-level authority

The holder of a parent controls the ability to create its next child. This allows different control models:

- creator-controlled Config;
- creator-controlled item updates;
- item-owner-controlled attributes;
- multisig or governance-controlled branches;
- permanently closed branches.

Control of one branch does not automatically grant control over other branches.

## Freezing a branch

A branch remains mutable while its controlling parent can authorize another child.

To permanently close a branch, first publish and verify its intended final child, then burn the controlling parent inscription using the Ordinals-recognized burn mechanism.

Burning the active child does not freeze the branch.

See [Freezing and finalization](10-freezing-and-finalization.md) for the complete branch-by-branch procedure.
