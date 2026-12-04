# Architecture

```mermaid
flowchart TD
  A[Unanimous rules approval] --> B[Fund and lock allocations]
  B --> C[Commit and file hash evidence]
  C --> D[Independent GenLayer assessment]
  D --> E{Challenge or unresolved?}
  E -->|Yes| F[Hold affected allocation]
  F -->|Reassessment| D
  F -->|Agreed expiry| H[Sponsor refund]
  E -->|No, window closed| G[Deterministic settlement]
  G --> I[Contributor claim]
  G --> H
```

## State

`collaborations: TreeMap[str, str]` stores bounded canonical JSON records; `ids: DynArray[str]` provides discovery. Every collaboration has an immutable hash over its validated, normalized input rules. Runtime fields (approvals, funding, evidence, assessments, challenges, settlement and claims) are appended separately. There is no owner or upgrade method in the application contract.

Each slot has an assigned wallet, fixed category and basis-point weight, 1–5 criteria, one evidence record, up to three assessments, and settlement/claim flags. A collaboration supports 1–12 participants, 1–16 slots and one public GitHub repository. Global discovery is capped at 500 collaborations for the MVP.

## Consensus

`assess` copies the necessary storage values into ordinary Python values before entering nondeterministic code. The leader and each validator independently fetch:

- `raw.githubusercontent.com/{owner}/{repo}/{40-character-commit}/{validated-path}`
- `api.github.com/repos/{owner}/{repo}/commits/{40-character-commit}`

Each execution checks response status, bounded byte length, SHA256, full commit SHA, GitHub author login and verified commit signature. Only then does it ask an LLM to assess the agreed criteria. The model returns boolean criterion results, one exact quote per criterion and a reason. Deterministic code derives the verdict from the boolean results and validates every positive quotation against the fetched content.

`gl.vm.run_nondet` (GenVM v0.4 API; renamed from older run_nondet_unsafe) uses a custom validator that independently reruns this process and compares **verdict, every criterion result, file digest and provenance status**. The validator also checks the leader's positive quotations. Different explanation wording and quote lengths are permitted. A fetch failure produces `INSUFFICIENT_EVIDENCE`, not an unsupported or successful contribution. Prompt/schema failures do not award funds. Storage writes occur only after nondeterministic execution returns.

## Accounting invariants

For a funded collaboration:

`funded = settled-earned + settled-refunds + unsettled-slot-budgets + rounding-dust`

Claimed earned amounts are tracked separately and cannot be claimed twice. Refund collection is cumulative: only the increment beyond `refunded` can be transferred. Every slot's `earned + refund == budget` after settlement. Dust is refunded only after all slots settle. A disputed slot cannot move another slot's funds. Integer wei amounts are serialized as decimal strings to avoid JavaScript precision loss.

## Time

Contract time comes from `datetime.now(timezone.utc)`, pinned by GenVM to the transaction timestamp. Submissions require `now < deadline`. Settlement requires `now >= deadline` and, for an assessed result, `now >= max(deadline, assessed_at) + challenge_seconds`. Challenges require the strict opposite inequality. An unresolved submitted allocation cannot settle before expiry. Missing submissions can be refunded after `deadline + challenge_seconds`.

## Transfers and frontend

`fund_and_lock` is payable. Claims and refunds update their replay-prevention state and emit a native GEN transfer using the EVM recipient interface; external messages execute on finalization. On Studionet, native balances are simulated and there is no live EVM ghost contract.

The frontend uses an account-free read client and finalized state. Studio handles signing with its built-in account. No credentials are transmitted to the website. The tracker distinguishes consensus status from execution success; finality alone is insufficient. Transaction hashes remain available locally to resume tracking after reload. Tracking never retries a write.
