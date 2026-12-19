# Shambhavi Eatery

Shambhavi Eatery is a responsive table-ordering prototype for guests and the team running service at the Itahari cafe. Public listing details shown here: 9 Laligurans Marga, Itahari, Koshi Province 56705; phone 982-4330939; listed closing time 8:00 PM; 4.5 rating from 10 reviews; wheelchair-accessible entrance; LGBTQ+ friendly. See the [Google Maps listing](https://maps.app.goo.gl/YNP6GGc11MXMy7bs7).

The prototype presents a vegetarian menu. Dish names, descriptions, photos, availability, and NPR prices are sample content pending confirmation by the eatery. The staff dashboard includes sample sales figures.

## Run locally

```bash
npm install
npm run dev
```

Open the Vite URL printed in the terminal. The customer flow opens first. Use the Guest / Staff switch and the demo passcode to enter the admin or kitchen workspace. This passcode is only a client-side demo gate, not authentication; anyone using the app can access staff tools. Use sample data only. The admin landing page is the Dashboard; use Log out to return to Guest and clear the current staff unlock.

Useful commands:

```bash
npm run build
npm run lint
```

## Prototype workflows

- Browse and filter sample cafe dishes; add dishes and adjust quantities before checkout.
- Submit an order with a kitchen note, then adjust quantities while its status is `Received`.
- Advance the order through `Received`, `Preparing`, `Ready`, and `Served` in the manager dashboard; the guest tracking view reflects the same local state.
- Call the server with a categorized request and resolve it from the manager dashboard.
- Review open orders, served demo sales, occupied tables, and attention items on the admin Dashboard.
- Keep a local roster of up to five employees, with simple role labels and active/inactive status. This is not staff account or HR management.
- Managers and kitchen staff can add, edit, pause, and delete vegetarian menu items in `Menu & availability`.
- Open `Tables & QR codes` to add, rename, or remove tables and preview or print QR codes one table at a time. The guest table can also be selected with `?table=08`.
- Create a group invite QR/link; invited members enter their name and phone number to join. The bill starts with equal shares; the host can edit amounts and generate a per-member payment-details QR.
- Select Hybrid at checkout to choose cash and online amounts that together equal the unpaid bill.

## Integration boundary

This is a front-end prototype, not a production point-of-sale or payment system. Orders, staff requests, menu edits, table configuration, group membership, and the employee roster persist in this browser's `localStorage`; they do not sync between phones or browsers. The displayed staff passcode is shared and client-side, so it provides no security boundary; anyone using the app can access staff tools and modify local data. Do not deploy this version for live operations or sensitive staff/customer information. Employee names and role labels do not create accounts. Online payment and per-member payment QRs are demo selections and do not charge money. Cash and hybrid options only record the guest's choice; hybrid amount inputs are validated to equal the bill but do not process a payment. Group invite QR links carry the table and bill amount; membership and contributions remain local to the browser. QR links use the current app address and must be regenerated for the deployed domain.

Before service use, add an authenticated API, persistent database, server-authoritative menu pricing and order state transitions, a realtime channel, and a payment-provider integration. See [docs/architecture.md](docs/architecture.md) for the system design and rollout plan.
