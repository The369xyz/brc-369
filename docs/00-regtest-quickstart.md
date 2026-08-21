# Regtest quickstart

![BRC-369 Regtest workflow](../assets/diagrams/08-regtest-workflow.svg)

BRC-369 deployments should be completed end-to-end on Bitcoin Regtest before Mainnet. Regtest provides a private chain, instant block generation and repeatable testing without spending real bitcoin.

The repository contains one complete two-item deployment:

- [Minimal Regtest example](../examples/minimal-regtest/README.md)

## Short path

```bash
# Terminal 1
bitcoind -regtest -txindex -rest -fallbackfee=0.00001

# Terminal 2
ord --regtest server --http-port 8080

# One-time wallet setup
ord --regtest wallet --server-url http://127.0.0.1:8080 create
ord --regtest wallet --server-url http://127.0.0.1:8080 receive
bitcoin-cli -regtest generatetoaddress 101 <ORD_RECEIVE_ADDRESS>

# Build starter files
npm run example:build
npm run example:status
```

The full example then walks through dependency inscriptions, Main, Settings, NFT HTML Parent, Config, item Attributes Parents, initial states, item HTML inscriptions and a live item update.

## Why the process is phased

Some files contain inscription IDs of files created earlier:

```text
Assets / OrdJS / Renderer / Handler
                 ↓ IDs inserted
              Config and Main
                 ↓ Main ID inserted
              NFT item HTML files
```

The helper records IDs in `examples/minimal-regtest/deployment.local.json` and regenerates only the files whose dependencies are available.

## Helper commands

```bash
npm run example:status
npm run example:set -- <key> <inscription-id>
npm run example:build
npm run example:validate-files
npm run example:validate-tree
```

The helper does not spend bitcoin, create transactions or control the wallet. It only records IDs, builds templates and validates files/tree structure. Inscription commands remain explicit so the developer can confirm every parent and child before broadcasting.

## Official references

- <https://docs.ordinals.com/guides/testing.html>
- <https://docs.ordinals.com/guides/wallet.html>
- <https://docs.ordinals.com/guides/explorer.html>
- <https://docs.ordinals.com/inscriptions/provenance.html>
