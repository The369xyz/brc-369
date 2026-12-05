# Security

Official project website: [brc.the369.xyz](https://brc.the369.xyz)

Main is immutable after inscription. Test all code, dependency IDs and tree indexes before deployment.

## Active-last-child behavior

The active state is always the absolute last child. Publishing a broken Config or attribute state can break output until a newer child is published. There is no automatic fallback.

## Executable dependencies

Treat every loaded script inscription as executable code. Audit Main, OrdJS, Handler, Renderer and every dependency before referencing them.

## Parent authority

Control of a parent inscription controls the ability to append the next child of that branch. Protect parent UTXOs and avoid spending them with software that does not perform inscription-aware sat control.

## Fully on-chain claims

A collection should only claim to be fully on-chain when every dependency needed for the final runtime is loaded from inscription content and no required external API, CDN or asset server is used.
