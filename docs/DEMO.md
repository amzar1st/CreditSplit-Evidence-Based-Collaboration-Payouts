# Demonstration walkthrough

This is an explicitly synthetic test collaboration with simulated test GEN. It demonstrates contract behavior, not real commercial contribution or earned income.

1. Open the public website and select `CREDITSPLIT_DEMO_V1`. Refresh to read current finalized state.
2. Check two distinct Studio wallet addresses, both participant approvals, fixed weights and the one-GEN funded pool.
3. Open **Evidence & decisions**. Every source links to the same small public test file pinned to a GitHub-signed merge commit. The file and its acceptance record are clearly labelled synthetic.
4. Expected documentary results:

| Slot | Weight | Evidence case | Expected result |
| --- | --- | --- | --- |
| IMPLEMENTATION | 40% | Both literal criteria appear in verified contributor's file | SUPPORTED |
| TESTING | 20% | Test plan is present; measured 10,000-user load-test results are absent | PARTIALLY_SUPPORTED |
| DOCUMENTATION | 15% | Requested Japanese manual is absent | UNSUPPORTED |
| DESIGN | 15% | Different assigned identity submits someone else's commit | INSUFFICIENT_EVIDENCE |
| HASH_CHECK | 10% | Claimed SHA256 differs from retrieved bytes | INSUFFICIENT_EVIDENCE |

The second participant's `creditsplit-demo` handle is a synthetic negative-test identity; it is intentionally **not** presented as verified ownership of the evidence.

5. Review criterion booleans, supporting quotations, provenance checks and reasons. A partial verdict earns exactly 50% of that slot's budget, not an AI-estimated percentage.
6. Inspect challenge history. Challenges hold the affected allocation; other eligible slots can settle independently. A reassessment uses the same pinned evidence and the recorded objections, then opens a fresh challenge period.
7. Check settled and claimed amounts and sponsor refunds. A pending external transfer is not the same as completed recipient credit. The machine-readable verification manifest records the evidence actually confirmed.
8. To try a new collaboration, open **Studio actions**, replace example wallet/login/repository values, and prepare a create call. In Studio, use the existing deployed contract, **Normal (Full Consensus)** and the built-in account selector. Do not redeploy.
9. Paste the resulting transaction hash into the CreditSplit tracker and wait for finalized successful execution. Refresh the collaboration to verify the state transition. An expected negative transaction is included to demonstrate failure reporting.

Unresolved allocations remain held until the agreed expiry; their expiry/refund behavior is also tested in local contract tests. The archived runtime-compatibility attempt is documented separately and is not the submission contract.
