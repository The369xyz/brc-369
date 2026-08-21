# Contributing

Official project website: [www.the369.xyz](https://www.the369.xyz)


BRC-369 is an open protocol specification with a reference implementation. Contributions must clearly distinguish between:

- normative protocol rules;
- optional reference implementation choices;
- Regtest tutorial behavior;
- AkuAku-specific historical behavior.

Do not silently turn an AkuAku implementation detail into a mandatory BRC-369 rule.

## Before opening a pull request

```bash
npm run check
npm run example:build
npm run example:validate-files
npm test
```

Changes to tree resolution or deployment order should also be tested with the complete Regtest example and `npm run example:validate-tree`.

Do not commit `examples/minimal-regtest/deployment.local.json` or generated files under `examples/minimal-regtest/build/`.
