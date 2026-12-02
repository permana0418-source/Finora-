# FINORA Security Specification (Phase 0)

## 1. Data Invariants
1. Every document under `/users/{userId}` and its subcollections belongs exclusively to the authenticated user whose `request.auth.uid == userId`.
2. No user can read, list, create, update, or delete another user's profile, accounts, transactions, budgets, savings goals, goal entries, debts, debt payments, reminders, or assets.
3. All document IDs (`userId`, `accountId`, `transactionId`, etc.) must match `^[a-zA-Z0-9_\-]+$` and be `<= 128` chars.
4. Every write enforces strict schema validation (`hasAll` + `hasOnly` on create; `affectedKeys().hasOnly(...)` + full entity validation on update), immutable `userId`/`createdAt`, and server-enforced `request.time` timestamps.
5. Financial amounts are validated (`amount > 0` for transactions/entries/payments, `limitAmount > 0` for budgets, `targetAmount > 0` for goals, `value >= 0` for assets/liabilities).
6. Internal transfers (`type == 'transfer'`) require distinct or valid `accountId` and `toAccountId` strings and cannot bypass schema constraints.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read on `/users/userA/transactions/tx1`.
2. Authenticated User B attempting `get` or `list` on `/users/userA/transactions`.
3. User A attempting `create` under `/users/userB/transactions/tx1`.
4. User A creating a transaction under `/users/userA/transactions/tx1` with `userId: "userB"` (Identity Spoofing).
5. User A injecting a shadow field `{ isAdmin: true, verified: true }` into `/users/userA` (Shadow Update).
6. User A modifying immutable `createdAt` or `uid` on `/users/userA` update.
7. User A creating a transaction with client-forged `createdAt` not equal to `request.time`.
8. User A creating a transaction with negative `amount: -500`.
9. User A creating an oversized `description` (`> 120` chars) or `notes` (`> 400` chars) to cause resource exhaustion.
10. User A writing to a malformed document ID containing path traversal or oversized string (`> 128` chars).
11. User A updating a `paid` debt record after terminal state lock without valid transition.
12. User A writing to an unknown collection `/secret/doc1` (Global Safety Net catch-all deny).
