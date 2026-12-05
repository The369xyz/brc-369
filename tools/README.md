# BRC-369 Developer Helper

Official BRC-369 website: [brc.the369.xyz](https://brc.the369.xyz)


`tools/brc369.mjs` is a local build and validation assistant for the two-item Regtest example in [`examples/minimal-regtest/`](../examples/minimal-regtest/README.md).

It does **not** create transactions, access private keys, control a wallet, mine blocks or inscribe files. The developer remains responsible for every Bitcoin and `ord` command.

## What the helper solves

A BRC-369 deployment must be built in dependency order:

```text
Assets and runtime dependencies
        ↓ inscription IDs
Main, Config and item states
        ↓ Main inscription ID
NFT HTML items
        ↓ parent/child inscriptions
Live BRC-369 tree
```

The helper records the IDs returned by `ord`, injects those IDs into templates, builds files that are ready to inscribe, checks generated files and validates the final parent/child tree through a local Ord server.

## Local deployment record

On first use, the helper creates:

```text
examples/minimal-regtest/deployment.local.json
```

It is copied from `deployment.example.json` and is excluded from Git. It stores:

- the network and Ord server URL;
- the example collection mode and supply;
- every inscription ID created during the walkthrough.

Do not use this file as a wallet backup. It contains public inscription IDs only.

## Commands

Run commands from the repository root.

### Show progress

```bash
npm run example:status
```

Displays every known inscription ID and marks missing values.

### Record an inscription ID

```bash
npm run example:set -- <key> <inscription-id>
```

Example:

```bash
npm run example:set -- handler d8e94f16c13d21795f7d1418ae6dc3a770ce1ccab6f3f823c110184c4c0e5631i2
```

The command rejects unknown keys and malformed inscription IDs.

Valid keys in the included example are:

```text
background
body
eyesBlue
eyesGreen
hat
unrevealed
ordjs
imageRenderer
handler
main
settings
nftHtmlParent
configV1
configV2Unrevealed
configV3Revealed
item1AttributesParent
item2AttributesParent
item1StateV1
item2StateV1
item1Html
item2Html
item1StateV2
```

### Build ready-to-inscribe files

```bash
npm run example:build
```

The build is deterministic: the previous generated `build/` directory is cleared before every run.

The helper copies files that need no IDs immediately and generates dependent files only when all required IDs are available. Waiting files and their missing dependencies are printed at the end.

Generated files are written to:

```text
examples/minimal-regtest/build/
```

Examples:

- `main.js` waits for the OrdJS inscription ID;
- `config.js` waits for the unrevealed image, Renderer and Handler IDs;
- item state files wait for their layer IDs;
- NFT HTML files wait for the Main inscription ID.

### Validate generated files

```bash
npm run example:validate-files
```

Checks generated JavaScript syntax, JSON syntax and unresolved template placeholders.

This command does not prove that the visual output is correct or that the IDs exist on Bitcoin. Those checks happen during the Regtest walkthrough.

### Validate the live BRC-369 tree

```bash
npm run example:validate-tree
```

Optional overrides:

```bash
node tools/brc369.mjs validate-tree \
  --main <MAIN_INSCRIPTION_ID> \
  --ord-url http://127.0.0.1:8080
```

The validator reads recursive endpoints from the Ord server and checks:

- Main child `0` is Settings;
- Settings child `0` is the NFT HTML Parent;
- the absolute last Settings child is the expected active Config;
- the NFT HTML item count matches the example supply;
- each item HTML contains its Item ID and references Main;
- in separate mode, Main child `N` is used as the attributes parent for Item `N`;
- each attributes parent has an active last-child state.

The validator follows all child pages, so it is not limited to the first recursive endpoint page.

### Reset the local example

```bash
npm run example:reset -- --yes
```

Deletes `deployment.local.json` and all generated build output, then recreates an empty build directory. It does not alter Regtest, Bitcoin Core, Ord, inscriptions or wallet state.

### Show CLI help

```bash
npm run example:help
```

## Typical workflow

```text
1. npm run example:build
2. Inscribe one dependency with ord
3. npm run example:set -- <key> <id>
4. Repeat for all dependencies
5. npm run example:build
6. npm run example:validate-files
7. Create the parent/child tree with ord
8. Record each returned ID
9. npm run example:validate-tree
10. Open the item HTML inscriptions and visually inspect rendering
11. Append a new state and verify that the output changes
12. Append a new Config and verify global behavior changes
```

The exact Regtest commands are in the [minimal Regtest walkthrough](../examples/minimal-regtest/README.md).

## Scope and limitations

The helper is deliberately tied to the included two-item `separate-attributes` example. It is an executable teaching tool and reference validation flow, not a general-purpose automatic BRC-369 deployer.

A production deployer may reuse its ideas, but should add project-specific schemas, supply handling, transaction review, wallet safety, retry behavior and stronger validation.
