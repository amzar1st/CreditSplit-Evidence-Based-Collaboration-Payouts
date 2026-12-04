# Project Explorer draft — CreditSplit

**Status: DO NOT SUBMIT YET.** Candidate 1.0.2 requires deployment and completion of live assessment/payout verification. See [TESTING.md](TESTING.md).

## Identity

- Project name: **CreditSplit**
- Short tagline: **Agreed rules. Verified work. Transparent payouts.**
- Suggested topics: collaboration, DAO tooling, evidence verification.
- Logo: [public/logo.svg](../public/logo.svg); a PNG is provided when generated.
- Repository: https://github.com/amzar1st/CreditSplit-Evidence-Based-Collaboration-Payouts
- Website: https://creditsplit.wirymink515.chatgpt.site
- Existing development contract: https://explorer-studio.genlayer.com/address/0x80664f81aBf064066B40aEDF2E0fE7476ed3303D
- Deployment transaction: https://explorer-studio.genlayer.com/tx/0xf70806a952afc0ec91b815e6781b806767fc8ea5836fadf7f67d3255f7b28ded

## Description draft (under 1,000 characters)

CreditSplit allocates collaboration rewards using rules agreed before work begins. Participants approve fixed identities, contribution categories, criteria, weights and deadlines; the sponsor funds and locks the agreement. Contributors submit commit-pinned public deliverables. GenLayer validators independently retrieve GitHub metadata and file bytes, verify hashes and signed commit attribution, and assess each criterion with grounded quotations. Contract logic converts supported, partially supported and unsupported results into fixed payouts; insufficient evidence holds the affected allocation. Challenges, reassessment, per-slot settlement, pull claims, expiry refunds and integer rounding make allocation transparent. The frontend reads the contract, prepares Studio wallet calls and tracks real transaction receipts. The MVP uses simulated test GEN on Studionet. Live assessment and payout validation remains pending.

## Evidence links

- [Architecture](ARCHITECTURE.md)
- [Security model and limitations](SECURITY.md)
- [Reproducible tests and honest verification status](TESTING.md)
- [Recorded transactions](transactions.json)
- [Machine-readable verification](../public/deployment.json)
- [Synthetic public fixture](fixtures/accepted-deliverable.md)
- [GitHub-signed acceptance commit](https://github.com/amzar1st/CreditSplit-Evidence-Based-Collaboration-Payouts/commit/d42ba6f4492acc04ec09c97458d592f56d36e60d)

## Required before submission

Complete every outstanding live check and ensure the checked-in candidate matches the deployed contract. Replace the pending-status sentence only after verification; do not describe local mock tests as GenVM or network-consensus tests. Studionet is a hosted development environment with simulated balances, not the public Clarke/Bradbury testnet. No social post or Explorer application has been submitted.
