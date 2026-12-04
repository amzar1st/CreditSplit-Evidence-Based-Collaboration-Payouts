# Security model and limitations

## What is enforced

- Fixed repository, wallets, GitHub handles, criteria, weights, deadlines and expiry; everyone must approve the same hash before funding.
- Assigned-wallet-only evidence submission and claiming; sponsor-only funding and refunds; party-only review and challenge.
- Full commit SHA, safe relative paths, exact raw-byte SHA256, GitHub-reported verified signature and matching commit author.
- Independent validator evidence retrieval and criterion evaluation, not format-only validation.
- Prompt data is explicitly treated as untrusted; positive results need exact supporting quotations.
- Fixed payout policy, bounded data, integer accounting, replay protection, per-slot challenge holds, expiry recovery and dust refunds.

## Trust assumptions

The team approves wallet/login mappings. An assenting wallet is not an OAuth proof of GitHub account control; participants must check mappings before agreeing. GitHub is authoritative for signature verification and account attribution. A verified signature is not proof of originality, authorship of every line, merged PR status, legal ownership or deliverable quality outside the agreed rubric. The MVP deliberately does not count commits or use unverifiable self-reported effort as credit.

The referenced file can describe work without proving it was actually performed. Criteria must demand evidence appropriate to the work; a statement saying tests passed is not the same as a test run. The demonstration uses a plainly labelled synthetic fixture and deliberately simple documentary criteria, not real earned rewards.

Only one pinned text file is accepted per slot. A challenge can request fresh independent evaluation of the same evidence; it cannot introduce a replacement file. Three assessment attempts cap retry costs and challenge griefing. Unresolved cases expire to the sponsor under the unanimously agreed expiry policy. A sponsor-benefiting expiry policy is a tradeoff, not neutral arbitration.

Read failures, identity mismatch, unsigned commits, oversized files and hash mismatch hold allocations. Public API rate limits or network outages can temporarily block assessment. Consensus and citation grounding mitigate but cannot eliminate model errors or prompt injection. There is no independent audit.

## Transfer limitations

Studionet runs a simulated native GEN ledger. Do not describe its transfers as production EVM transfers or use real funds. Contract settlement/claim flags and an emitted message are not by themselves proof of recipient credit. Verification must also inspect finalized message execution and balance effects. On a live chain, an external message can fail; there is no implemented message-failure recovery mechanism in this MVP. This version must remain test-only until delivery guarantees and recovery are audited.

## Disclosure

Report reproducible issues through this repository's GitHub Issues. Do not include private keys, seed phrases, access tokens or private contributor data.
