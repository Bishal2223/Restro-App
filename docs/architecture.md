# Mesa System Architecture

## Product boundary

The current app is a UI prototype. Its React state and `localStorage` are deliberately not treated as a shared database, a payment ledger, or an authorization boundary. The design below is the recommended production shape for a single restaurant that can later grow to multiple locations.

## Target system

```mermaid
flowchart LR
  Guest[Guest web app]
  Staff[Manager and kitchen web app]
  Edge[CDN and web host]
  API[Authenticated application API]
  DB[(PostgreSQL)]
  RT[Realtime gateway]
  Bus[Transactional outbox and event bus]
  Pay[Payment adapter]
  Provider[Payment provider]
  POS[POS integration]

  Guest --> Edge
  Staff --> Edge
  Edge --> API
  Guest <-->|order and table events| RT
  Staff <-->|queue and request events| RT
  RT <--> API
  API --> DB
  DB --> Bus
  Bus --> RT
  API --> Pay
  Pay --> Provider
  Provider -->|signed webhooks| API
  API <-->|optional menu and settlement sync| POS
```

Start as a modular monolith: one API deployment with clear modules for catalog, table sessions, ordering, staff requests, billing, and reporting. Keep payment and POS behind provider interfaces. Introduce separate services only when team ownership or measured load justifies the operational cost.

## Core records

- `restaurant`: tenant and operating configuration; all restaurant-owned records include `restaurant_id`.
- `table`: human-readable table number plus an opaque, revocable QR token. Never trust a table number supplied by a browser as authorization.
- `table_session`: active visit at a table, including open/closed state and an unguessable session identifier.
- `menu_item`, `menu_category`, `menu_availability`: server-owned descriptions, prices, allergen data, and service-time availability.
- `order`, `order_item`, `order_event`: immutable price snapshots, quantities, notes, status, actor, and timestamps. Use an order version for concurrent edits.
- `staff_request`: table session, request category, assignment, resolution actor, and timestamps.
- `bill_group`, `group_member`, `contribution`: table-session membership and allocations. A contribution is not a payment until the provider confirms it.
- `payment_intent`, `payment_event`, `refund`: provider references, idempotency key, amount/currency, state, and verified webhook history. Do not store card numbers or security codes.
- `staff_user`, `role_assignment`, `audit_event`: authenticated staff identity, least-privilege roles, and sensitive-operation audit trail.

Use integer minor currency units (paisa for NPR) and an explicit ISO currency code. Persist menu price snapshots with each order item so later menu edits cannot rewrite an existing check. Confirm local tax, receipt, and settlement requirements with the restaurant's accountant before launch.

## API and event outline

All endpoints are restaurant-scoped on the server. Validate payloads, price, availability, table-session status, and order version server-side.

| Operation | Suggested endpoint | Notes |
| --- | --- | --- |
| Resolve table QR | `POST /v1/table-sessions` | Exchange a revocable QR token for a short-lived guest session. |
| Read menu | `GET /v1/menu` | Return only currently orderable items, with currency and allergen data. |
| Create order | `POST /v1/orders` | Validate current prices and return an order ID plus status. |
| Amend order | `PATCH /v1/orders/{id}` | Accept only while policy allows; require an `If-Match` version. |
| Create staff request | `POST /v1/table-sessions/{id}/requests` | Rate-limit and deduplicate repeated taps. |
| Advance order | `POST /v1/orders/{id}/transitions` | Staff-only, role-checked state transition with audit event. |
| Start group bill | `POST /v1/table-sessions/{id}/bill-groups` | Create invite token and member allocation rules. |
| Start contribution | `POST /v1/bill-groups/{id}/payment-intents` | Server validates allocation; provider owns card entry. |

Publish events such as `OrderPlaced`, `OrderAmended`, `OrderStatusChanged`, `StaffRequestCreated`, `StaffRequestResolved`, and `ContributionSettled`. Persist the state change and an outbox record in the same database transaction. A worker publishes the outbox to the realtime gateway; clients refetch authoritative state after reconnecting.

## Order policy and realtime

Recommended initial policy: guests may add, remove, or change quantities while an order is `Received`. Once the kitchen moves it to `Preparing`, changes become a new order or a staff-assisted amendment. Enforce this in the API transaction, not only in the UI. Use optimistic concurrency so two guests editing the same order cannot silently overwrite one another.

Use WebSockets for low-latency kitchen and guest updates, with Server-Sent Events as a simpler alternative if clients only need server-to-browser events. Authorize every subscription against the active restaurant and table session. Reconnect with a cursor or refetch to recover missed events; do not make a socket the source of truth.

## Payments and group settlement

Offer distinct paths in the checkout API:

- **Cash:** create an unpaid check and record the eventual staff-confirmed settlement.
- **Online:** create a provider-hosted payment intent; mark settled only from a verified provider webhook or a provider-confirmed server lookup.
- **Hybrid:** reserve the order online, then let staff complete cash/card settlement at the counter or terminal. The reservation must not be reported as captured funds.
- **Group:** create one bill group, then one provider payment intent per member allocation. Track `due`, `pending`, `settled`, and `failed` separately. Recompute the remaining balance transactionally and define who covers rounding, tips, tax, and an abandoned remainder.

Use provider idempotency keys, signed webhook verification, replay protection, reconciliation, and explicit refund handling. Keep provider secrets on the server. Do not collect or proxy raw card details through Mesa.

## Security and operations

- Authenticate managers and kitchen staff; authorize by restaurant and role on every write.
- Treat QR tokens as bearer credentials: use high-entropy opaque tokens, store only a hash where feasible, support revocation/rotation, and scope guest access to one active table session.
- Apply rate limits and abuse controls to guest order, request, and payment-intent creation.
- Use HTTPS, secure cookies or short-lived session tokens, CSRF protections for cookie-backed writes, strict CORS, and a restrictive Content Security Policy.
- Validate all inputs and recalculate totals, discounts, tax, and availability on the server.
- Keep an append-only audit trail for status changes, price overrides, refunds, and staff actions.
- Monitor order age, kitchen-stage duration, payment failures, webhook lag, and realtime disconnects. Alert on stuck outbox events and unreconciled payments.
- Back up the database, test restore procedures, and define retention rules for guest identifiers and payment metadata.

## Delivery sequence

1. Replace local demo state with the API and relational schema; preserve the guest and manager interaction contracts.
2. Add staff authentication, restaurant roles, signed table QR tokens, and server-side order transition rules.
3. Add realtime fan-out and durable outbox processing; verify reconnect and duplicate-event behavior.
4. Integrate one payment provider in test mode, then implement webhooks, reconciliation, refunds, and the hybrid settlement workflow.
5. Pilot with a small set of tables, staff training, printed QR checks, and operational monitoring before broad rollout.

## Current prototype map

| Area | Current behavior | Production replacement |
| --- | --- | --- |
| Guest menu and cart | In-memory React state | Menu and order API |
| Order tracking and manager queue | Shared state in this browser | Database plus authenticated realtime subscriptions |
| Table QR | Generated from the current origin and table query | Deployed HTTPS URL with revocable opaque token |
| Waiter calls | Locally persisted request list | Durable staff request queue and assignment |
| Payments and split contributions | UI selections and browser-local amounts | Payment intents, verified events, and settlement ledger |
| Manager access | Shared passcode is a client-side demo gate only; anyone using the app can access staff tools | Staff authentication, roles, and tenant authorization |