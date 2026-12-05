# Development checkout integrity

This is development tooling, not a new protocol release or a change to the BRC-369 specification. The public v1.0.0 tag and historical `SHA256SUMS.txt` remain unchanged.

- `npm run check` checks exact current bytes against `WORKTREE-SHA256SUMS.txt`, then runs the existing structural and syntax checks.
- `npm test` includes that check and the existing runtime smoke tests.
- `npm run check:release-manifest` compares the current checkout directly to the historical manifest. It is expected to report differences in this development checkout, including intentional editorial, security and tooling changes. This command does not claim to verify a separate original release archive.
- Review each intended change before updating its worktree hash. Do not regenerate the historical release manifest or blindly rehash unexpected changes to make a test pass. The worktree manifest includes the historical manifest itself; it excludes its own bytes. It is a consistency check, not a cryptographic signature.

## Historical baseline

The original v1.0.0 tag is the historical release reference. Of its 106 manifest entries, 96 match the normalized source snapshot exactly and ten match the historical manifest after LF-to-CRLF conversion. No runtime or example code bytes are changed by this maintenance update. The historical manifest remains unchanged; do not treat expected differences as a reason to rewrite it.

The historical line-ending differences arise from text normalization and must not be mistaken for an on-chain content change. The readable live examples are reconstructions; they are not guaranteed to be byte-identical to served inscriptions.

## Observed AkuAku snapshot

On 5 December 2026 at the reported public Ordinals index tip of block 978924, all 12 recorded IDs were observed, all seven tested relationships matched, and the recorded Config and Item #1 Attributes matched the last children of their respective parents. Served content hashes matched the historical manifest for OrdJS, Handler and Image Renderer. Item #1 HTML differed from the checkout only by line endings, but its served hash did not match the historical manifest. Config and Item #1 Attributes differed only by line endings and trailing commas; Main also differed in explicit catch/log/rethrow error handling.

This is a scoped public-index observation, not independent Bitcoin consensus validation, raw witness validation, full collection conformance, or rendered-output testing. See the [publisher evidence snapshot](examples/akuaku/evidence/2026-12-05.json) and the [official documentation site](https://brc.the369.xyz/docs/akuaku/).
