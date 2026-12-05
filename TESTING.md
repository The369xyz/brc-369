# Testing and release validation

Use this checklist for implementation changes, release validation and optional end-to-end Regtest verification.

A release or major implementation update is accepted only after the chosen scenario proves all of the following:

1. A clean checkout passes `npm run check`.
2. The helper can be reset and started from an empty local deployment record.
3. Static assets and runtime dependencies can be inscribed on Regtest.
4. The helper correctly injects returned inscription IDs into Main, Config, item states and HTML files.
5. Main child `0` is Settings.
6. Settings child `0` is the NFT HTML Parent.
7. The absolute last Settings child resolves as the active Config.
8. Item HTML inscriptions render their expected output through the immutable Main inscription.
9. In the reference separate profile, Item ID `N` resolves Main child `N` as its attributes parent.
10. Appending a new item state changes only the intended item.
11. Appending an unrevealed Config changes the global output.
12. Appending a later revealed Config restores the intended output.
13. `npm run example:validate-tree` passes after each expected topology change.
14. The walkthrough is repeatable from a reset Regtest environment.

Any mismatch between the documentation, starter code, helper output and observed Regtest behavior should be fixed before the affected version is tagged as stable.

## Automated checks

```bash
npm test
npm run example:reset -- --yes
npm run example:build
npm run example:validate-files
```

`npm test` verifies repository integrity and runs the self-contained runtime smoke suite for child pagination, separate attributes, shared attributes, reveal behavior and the full Main bootstrap path.


## Development checkout integrity

The maintained checkout uses `WORKTREE-SHA256SUMS.txt` for exact current file hashes. The historical v1.0.0 `SHA256SUMS.txt` is retained unchanged. See [WORKTREE-INTEGRITY.md](WORKTREE-INTEGRITY.md) for the distinction and the known historical byte differences. A passing development check is not an original-release or on-chain conformance certificate.
