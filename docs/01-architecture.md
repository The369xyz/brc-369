# Architecture

![BRC-369 core tree](../assets/diagrams/01-core-tree.svg)

BRC-369 separates an immutable bootstrap from append-only state branches.

## Main

Main is the collection entrypoint. A developer may customize it before inscription, but the deployed Main can never be edited.

Main child `0` is always the Settings Parent in the BRC-369 tree.

## Settings

Settings contains two different branches:

```text
Settings
├── Child 0: NFT HTML Parent
│   ├── Item HTML #1
│   ├── Item HTML #2
│   └── Item HTML #N
│
├── Config v1
├── Config v2
└── Absolute Last Child: Active Config
```

The NFT HTML Parent is not the Config parent. Both are direct children of Settings. Child `0` is permanently reserved for the NFT HTML Parent, while later children are Config versions.

## Item states

In the separate-attributes reference profile, Main child `N` is the Attributes Parent for Item ID `N`. Each parent can receive new attribute children over time. The absolute last child is active.

In shared mode, Main child `1` is a shared state parent and its absolute last child contains the active shared dataset.

## Optional Upper Root

An Upper Root may be used for project-level provenance. AkuAku places Main as child `0` of an Upper Root. This extra layer is optional and is not required for a general BRC-369 deployment.
