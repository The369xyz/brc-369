# AkuAku — first live BRC-369 example

BRC-369 official website: [www.the369.xyz](https://www.the369.xyz)

AkuAku is the first live collection built with the architecture later formalized as BRC-369.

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
