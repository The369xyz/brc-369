# Attribute modes

![Attribute modes](../assets/diagrams/03-attribute-modes.svg)

## Separate attributes

Every item has a dedicated Attributes Parent. In the reference mapping, Item ID `N` resolves to Main child index `N`.

A state file may expose any structure understood by the Handler. The reference image example uses:

```js
window.attr_list = {
  background: ["INSCRIPTION_ID"],
  face: ["INSCRIPTION_ID", "INSCRIPTION_ID"],
  eyes: ["INSCRIPTION_ID"],
  hat: ["INSCRIPTION_ID"]
};
```

## Shared attributes

All items use one shared dataset under Main child `1`.

```js
window.inscriptions = [
  "LAYER_0_INSCRIPTION_ID",
  "LAYER_1_INSCRIPTION_ID",
  "LAYER_2_INSCRIPTION_ID"
];

window.collections = {
  1: [0, 1],
  2: [0, 2]
};
```

This schema is only the reference example. A developer can use a different structure with a custom Handler.
