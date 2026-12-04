# Testing status

**Not yet ready for Project Explorer submission.** Last locally validated candidate: **1.0.2**. Deployed contract: **1.0.1**. The archived deployed source is kept separately and checked against live code.

## Automated checks

`npm test`: **39 passing tests** (27 Python behavioral tests of the actual contract with a minimal host substitute; 12 JavaScript receipt/accounting tests).

Coverage includes unanimous rules approval, immutable hash validation, funding authorization and replay protection, valid allocation sums, identity uniqueness, assigned-wallet evidence access, commit/path validation, deadlines, per-allocation challenge holds, partial payouts, unresolved expiry, dust and payout conservation, duplicate claims/refunds, quotation grounding, independent-validator disagreement, digest mismatch, bounded explanations, status normalization, RPC interruption, timeout, HTML escaping and bigint handling.

`npm run build`: Vite production build. This compiles the frontend but is not browser or on-chain verification.

## Live checks completed

The machine-readable source of truth is [deployment.json](../public/deployment.json). The read-only verifier uses real RPC data, checks network identity and source hashes, and verifies the execution results of the recorded transactions. It deliberately reports `submissionReady: false` while major checks are incomplete.

- Studionet chain ID 61999.
- Successful full-consensus deployment of 1.0.1 at `0x80664f81aBf064066B40aEDF2E0fE7476ed3303D`.
- Two different built-in Studio accounts approved the same rules hash.
- One simulated test GEN funded and locked.
- Five commit-pinned evidence submissions recorded from their assigned wallets.
- The first assessment failed with a model explanation exceeding 1800 characters. No credit was awarded. The receipt is preserved as a real failure test.
- Candidate 1.0.2 deterministically bounds only the explanatory prose without changing any criterion result, provenance or payout decision; two regression tests cover this fix.
- Published-site browser checks confirmed live dashboard and evidence reads, approval input preparation, and correct tracking of both a finalized successful deployment and a finalized unsuccessful assessment. A desktop screenshot is saved in docs/screenshots/overview.jpg. Responsive CSS is included; mobile viewport behavior has not been browser-verified.

## Blocked live checks

Automatic browser approval review rejected an assessment retry, classifying simulated GEN operations as consequential financial transactions. It rejected the retry again after read-only network checks and official documentation established that Studio balances are simulated and there is no EVM layer. No alternate submission route was used.

Required continuation:

1. Deploy candidate 1.0.2 in Studio using the built-in account and Normal (Full Consensus), then record the deployment hash/address. Do not redeploy an unchanged contract.
2. Update frontend configuration and verification source paths to the exact new deployment.
3. Run a new collaboration with enough submission time. Verify full support, partial support, unsupported evidence and insufficient evidence against the pinned public fixture.
4. Challenge and reassess a slot; verify it cannot settle while challenged and that unrelated slots can settle.
5. Verify finalized claims, actual simulated recipient balance changes, emitted transfer delivery, sponsor refunds, rounding conservation and repeat-claim rejection.
6. Exercise both successful and unsuccessful receipts through the published frontend tracker.
7. Update the manifest and submission draft only after all checks pass.

The UI's Studio signing handoff is explicit. Preparing inputs does not submit a transaction, and CreditSplit never claims that a Studio wallet is connected to its separate website origin.

## Reproduction

```bash
npm ci
npm test
npm run build
npm run verify:live
```

The live verifier performs a bounded set of read-only requests. Do not loop or increase request rates when Studio reports a rate limit. The environment is ephemeral and may reset; current RPC state takes precedence over archived snapshots.
