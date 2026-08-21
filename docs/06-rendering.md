# Rendering flow

![Runtime flow](../assets/diagrams/04-runtime-flow.svg)

A reference NFT resolves as follows:

1. Item HTML reads its Item ID and loads Main.
2. Main loads OrdJS and resolves Settings from Main child `0`.
3. Main loads the absolute last Settings child as Config.
4. Main loads the runtime scripts listed by Config, such as Renderer, Handler and optional extras.
5. Handler resolves the active item or shared attributes.
6. Renderer loads on-chain assets and produces the final output.

The reference implementation renders ordered image layers to Canvas. This is not a protocol restriction. A developer may render SVG, animation, interactive content, game state or another deterministic on-chain experience.
