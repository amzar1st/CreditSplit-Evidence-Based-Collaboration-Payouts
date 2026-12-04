# CreditSplit

**Development status: candidate 1.0.2 is locally tested; deployed version 1.0.1 requires further live validation. Not yet ready for Explorer submission.**

**Evidence-based collaboration payouts on GenLayer.** Agree on responsibility, weight and evidence before work begins; independently verify contribution criteria; calculate payouts with deterministic integer arithmetic.

- Website: https://creditsplit.wirymink515.chatgpt.site
- Network: **Studionet**, chain ID **61999** (hosted development environment, not public testnet Clarke)
- Contract: `0x80664f81aBf064066B40aEDF2E0fE7476ed3303D`
- [Contract explorer](https://explorer-studio.genlayer.com/address/0x80664f81aBf064066B40aEDF2E0fE7476ed3303D)
- [Open deployed contract with Studio's built-in wallet](https://studio.genlayer.com/contracts?import-contract=0x80664f81aBf064066B40aEDF2E0fE7476ed3303D)
- [Deployment transaction](https://explorer-studio.genlayer.com/tx/0xf70806a952afc0ec91b815e6781b806767fc8ea5836fadf7f67d3255f7b28ded)

## The trust problem

A maintainer controlling a shared reward can otherwise change the allocation after seeing the work. Contributors can also submit copied work, mutable branch links, or unsupported claims. CreditSplit fixes allocations before funding and binds evidence to agreed wallet/GitHub identities, a repository, an immutable commit, a file digest, and independently reviewed criteria.

## Product workflow

1. A sponsor creates a collaboration: one public repository, participants, fixed contribution categories, allocation slots, integer weights totalling 10,000 basis points, criteria, evidence deadline, challenge period and expiry.
2. **Every participant** approves the same immutable rules hash, including identity mappings. No rule-edit method exists.
3. The sponsor deposits native test GEN using `fund_and_lock`. Submissions can begin only after funding locks the collaboration.
4. An assigned contributor submits one commit-pinned UTF-8 text file per slot. Each file is limited to 24KB. Multiple slots can use the same file if their independent criteria allow it.
5. GenLayer validators independently fetch GitHub commit metadata and raw file bytes, verify the SHA256, verify that GitHub reports a verified commit signature, match the GitHub author to the pre-agreed login, and assess every criterion with grounded quotations.
6. Any team party can challenge an assessment during the challenge window. A challenge holds that allocation. Reassessment independently checks the same immutable evidence and considers the objections. Up to three assessments are allowed; this is not a general-purpose arbitration system and cannot replace evidence after the deadline.
7. Anyone can settle an eligible slot after the submission deadline and its challenge window. Earned GEN is pull-claimed by the assigned wallet; unused allocation is refundable to the sponsor. Other slots can settle while one is unresolved.
8. Unresolved evidence stays held until the **pre-agreed expiry**, then becomes refundable to the sponsor. No hidden administrative override.

### Fixed payout policy

| Verdict | Criterion rule | Earned portion of slot budget |
| --- | --- | --- |
| `SUPPORTED` | All criteria met | 100% |
| `PARTIALLY_SUPPORTED` | Some criteria met | 50% |
| `UNSUPPORTED` | No criteria met, valid provenance | 0% |
| `INSUFFICIENT_EVIDENCE` | Missing/unavailable/mismatched/unverifiable evidence | Held until resolved or expiry |

Each allocation budget is `floor(funded_wei × weight_bps / 10000)`. Partial awards are `floor(budget / 2)`. Residual wei are returned to the sponsor once every slot is settled. No floating-point arithmetic or AI-assigned percentages.

## Run locally

```bash
npm ci
npm test
npm run dev
npm run build
npm run verify:live
```

Requires Node.js 22+ and Python 3.11+. Python tests use a small host substitute to execute the **actual contract**, with deliberately mocked network/LLM responses. These do not claim to simulate GenVM or economic consensus. Live receipts and read-only verification provide separate deployment evidence.

## Frontend and signing

The dashboard reads directly from the deployed contract through `genlayer-js`, using finalized state. It renders approvals, rules, weights, evidence, criteria, quotations, challenge history and accounting. The action workspace prepares **every supported write method** and provides explicit Studio signing handoff instructions. The transaction tracker polls real receipts and distinguishes pending, accepted, finalized successful execution, failure, RPC interruption, and tracking timeout.

Studio's built-in account keys remain isolated to Studio's origin. The frontend **does not inject or connect Studio's wallet**, export keys, ask for a seed phrase, or pretend that preparing a call submits it. Open Studio, select the deployed instance, paste the prepared inputs, and sign. Then track the resulting hash in CreditSplit. No MetaMask is required.

## Documentation

- [Architecture and invariants](docs/ARCHITECTURE.md)
- [Security and limitations](docs/SECURITY.md)
- [Testing and verification](docs/TESTING.md)
- [Demo walkthrough](docs/DEMO.md)
- [Project Explorer submission draft](docs/SUBMISSION.md)
- [Machine-readable deployment evidence](public/deployment.json)

## Important boundaries

Studionet balances and transfers are **simulated native GEN** within Studio; this is a working test environment, not real money or an EVM mainnet deployment. The host can reset state. Signature verification reduces forged Git author metadata, but the team itself approves wallet-to-login mappings; it does not prove a real-world identity. GitHub signature verification and association remain dependent on GitHub's current authoritative metadata. The MVP supports signed text deliverables, not private repositories, binary design assets, OAuth identity proof, or automatic historical PR/review attribution.

The assessment explanation-length failure is fixed in candidate 1.0.2 but that candidate has not been deployed. Automatic approval review blocked further simulated-network writes. See TESTING.md for completed and pending checks.

No independent security audit has been completed. Do not use this version for real funds.

## License

MIT. See [LICENSE](LICENSE).
