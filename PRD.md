# SHAMBHAVI EATERY — COMPLETE PRD MASTER DOCUMENT

## Document Control
- **Version:** 1.1
- **Date:** 2026-12-16
- **Project:** Shambhavi Eatery Scan-to-Order System
- **Venue:** 9 Laligurans Marga, Itahari, Koshi Province, Nepal · 100% vegetarian café · closes 8:00 PM · 4.5★ (10 reviews)
- **Prepared by:** Coordinated product development team (Product Manager as lead, with Research Synthesist, Business Strategist, UI/UX Architect, Software Architect, Database Architect, Security Engineer, QA Engineer, DevOps Engineer, Financial & Technology Researcher roles)
- **Budget:** NPR 0 initial development; zero recurring cost target for Phase 1–2
- **Status:** Frontend demo implemented; not production-ready. See §0.8 for current implementation, known limitations, deferred work, and handover checklist.
- **Research baseline:** 2025-12-15; implementation status last checked 2026-12-16; estimates and unverified owner inputs are identified in the relevant sections.

---

## TABLE OF CONTENTS
0. [Project Vision and Overview](#0-project-vision-and-overview)
   - [Implementation Status and Handover Record](#08-implementation-status-and-handover-record)
1. [Product Discovery & Research](#1-product-discovery--research)
2. [Competitor Analysis](#2-competitor-analysis)
3. [Software Requirements Specification](#3-software-requirements-specification)
4. [User Roles & Permissions](#4-user-roles--permissions)
5. [User Flows & Use Cases](#5-user-flows--use-cases)
6. [Technology Stack Analysis](#6-technology-stack-analysis)
7. [Security & Privacy Plan](#7-security--privacy-plan)
8. [Information Architecture](#8-information-architecture)
9. [Design System](#9-design-system)
10. [System Architecture](#10-system-architecture)
11. [Full SRS (duplicate for reference)](#12-software-requirements-specification-full)

---

## 0. PROJECT VISION AND OVERVIEW

### 0.1 One-Sentence Vision Statement
Shambhavi Eatery's in‑house QR table‑ordering system gives the owner dish‑level sales data and kitchen transparency that no commercial SaaS service provides at any price — and at near‑zero marginal cost vs. NPR 200–1,000/mo subscriptions. The system is bilingual (EN+NE), supports group bill‑split (a genuine local pain point), works offline‑first for Itahari's variable connectivity, and lets the owner control every aspect of the menu and pricing without platform gatekeepers. The unique differentiator is the kitchen‑status story: guests can see their food being prepared, right from their table.

### 0.2 Problem Statement
At a small single‑seating café, the wait‑to‑order gap and paper bill‑splitting hurt the guest experience and blind the owner to per‑dish demand. The existing prototype proves the guest + staff interaction model end‑to‑end but persists all state in `localStorage` (one browser only), and menu content/prices are still sample data pending owner confirmation.

### 0.3 Long‑Term Direction (12–18 months)
Expand the system to support live API sync across devices, integrate a payment provider (eSewa/Khalti/Fonepay QR) in Phase 3, and optionally pilot multi‑venue tenancy — all while preserving the owner's full data control, bilingual UI, and near‑zero marginal cost per additional table.

### 0.4 Primary Objectives (Deliverables by Phase)
- **Phase 1 (Frontend demo, current):** Guest + staff workspaces using sample content and browser-local state. The current build is a single-browser prototype; it does not sync across devices and is not approved for live operations. See §0.8.
- **Phase 2 (Live Service):** Modular‑monolith API + PostgreSQL + realtime WebSocket; signed revocable QR tokens; staff auth + roles; group split sync across devices; kitchen display board (S8); daily summary dashboard (S9); review link (G11).
- **Phase 3 (Payments):** One provider (eSewa/Khalti/Fonepay QR) in test mode; webhooks, reconciliation, refunds; hybrid settlement at owner's counter. Owner chooses provider; backend keeps provider behind an interface so switch is config‑only.

### 0.5 Success Metrics (90 days post‑launch)
| Metric | Target |
|---|---|
| Scan‑to‑order conversion (QR vs hand‑taken) | ≥ 70% of tables |
| Median guest scan‑to‑submission | ≤ 3 min |
| Guest requests via app vs shouted | ≥ 50% |
| Kitchen first‑action latency (Received → Preparing) | ≤ 5 min |
| Group bills split via app vs at counter | ≥ 30% of group visits |
| Staff dashboard adopted by all roles | 100% (≤2 devices) |
| Kitchen display actively used (not just mobile board) | 100% of pilot services |
| Post‑meal reviews via app link | ≥ 20% of served orders |

### 0.6 Constraints & Assumptions
**Constraints:** Single venue only; 100% vegetarian menu; closes 8 PM; Nepal‑scoped market (eSewa/Khalti/Fonepay); staff ≤5; guest phones only (no app install); demo mode must work without backend.

**Assumptions:** Owner confirms final menu/prices/photos before Phase 1; 1 kitchen kiosk device available on floor; staff will adopt dashboard in Week‑1 dry‑run; Google review live URL will be provided; WiFi SSID configurable in owner dashboard; split‑bill remainder policy: "last‑settled‑or‑host‑covers" (default).

### 0.7 Open Decisions (Pending Owner Input)
1. Final menu content and pricing (6 sample items → real content).
2. Nepali spelling of **शम्भवि** (brand name on printed tents).
3. Payment provider for Phase 3 (eSewa/Khalti/Fonepay QR — confirm with accountant & Itahari availability).
4. Split‑bill remainder policy (who covers rounding, tips, abandoned remainder).
5. WiFi SSID + captive‑portal URL (G12 venue‑strip feature).
6. Google review live URL (G11 review prompt).
7. Staff device count on floor (assumed 2 + 1 kiosk; validate Week‑1 pilot).
8. Whether to implement `?group` URL param reader (audit finding, low priority P3).

### 0.8 Implementation Status and Handover Record

**Status date:** 2026-12-16  
**Overall status:** The frontend prototype is implemented and builds successfully. It is suitable for demonstrations and local workflow testing only, not live restaurant operations. This section is the current source of truth for delivery status; requirements and architecture elsewhere in this PRD describe intended behavior unless explicitly marked implemented.

#### Implemented in the frontend prototype

| Area | Present behavior | Boundary |
|---|---|---|
| Guest menu and ordering | Sample vegetarian menu, categories, cart, order placement, order tracking, and further items added to an existing table order. Placed items and newly added cart items are presented separately. | Menu, prices, orders, and status are demo data/state; no server or cross-device synchronization. |
| Bill and payment choices | Receipt totals aggregate the table's recorded orders. Cash, online-demo, hybrid cash/online amounts, and group split allocation flows are represented. Group members join by invite QR/link and can adjust their shares. | Selections and QRs do not charge or confirm money. Do not treat them as payment records or settlement. |
| Kitchen and records | Kitchen board advances orders through Received, Preparing, Ready, and Served. Served orders leave the active board and remain in local records. Kitchen can view daily records; admin can view all records and export reports. | Records exist only in the current browser and are not an accounting ledger. |
| Admin dashboard and operations | Dashboard shows local open-order, served-total, active-table, request, and recent-order summaries. Admin tools include menu availability, tables/QRs, Wi-Fi settings, daily summary, and order records. | Figures are derived from browser-local/sample records; no authoritative sales or performance data. |
| Employee roster | Admin can list up to five employees, choose Manager/Kitchen/Server labels, change active status, and remove entries. | Browser-local planning roster only; it creates no accounts, credentials, permissions, HR, or payroll records. |
| Wi-Fi | Guest registration form requests name, location, and date of birth before showing the Wi-Fi QR. Admin can change the SSID/password used by the local QR. | No captive-portal integration or cross-device config sync. Do not put real guest personal information in the demo; decide purpose, consent, and retention before any live collection. |
| Language, images, and offline shell | English/Nepali toggle, lazy-loaded menu images, and service-worker caching for the app shell/assets are present. | Verify translations and offline behavior on target devices before handover. Offline caching does not queue or synchronize orders. |
| Staff access and logout | Staff role selection, shared demo passcode gate, and logout returning to Guest are present. A demo-only warning is shown in staff entry/workspace and documented. | The passcode is in client code and UI. It is not authentication or an authorization boundary; anyone with the app can access staff tools. |

**Security review record (2026-12-16):** A focused review rated the shared client-side passcode exposure HIGH severity. The owner selected the prototype-only path: disclose the limitation and keep sample data only. No server-side authentication or authorization was implemented; do not treat the finding as technically remediated.

#### Deferred / not implemented

| Deferred item | Required before |
|---|---|
| Server-side staff authentication, role authorization on every privileged operation, secure sessions, and audit trail | Any live staff or admin use |
| API, persistent database, authoritative menu/prices/orders, shared state, backups, and multi-device synchronization | Live multi-device service |
| Realtime kitchen/guest updates from an authoritative service | Live operations across devices |
| Signed, revocable table QR tokens and server-validated table sessions | Public production QR deployment |
| Real payment-provider checkout, verified settlement/webhooks, refunds, and reconciliation | Accepting online or hybrid payments |
| Data governance for guest name/location/date of birth, including purpose, consent, retention, and deletion | Collecting real guest details |
| Reservations, takeaway/delivery, inventory/ingredients, suppliers/purchase orders, discounts, loyalty/rewards, and advanced analytics | Only if the owner validates a business need |
| Production hosting, monitoring, restore procedures, owner-confirmed content, and staff training | Handover for real service |

#### Validation completed

- `npm run build` passed (TypeScript build and Vite production bundle).
- `npm run lint` passed.
- Browser smoke checks covered admin Dashboard entry, mobile layout, employee add/remove and five-person cap, demo warnings, and Logout. These are manual smoke checks, not a full automated end-to-end suite.

#### Cost and handover position

The current source code uses open-source frontend dependencies and can be built locally without a paid service. No production hosting, domain, backend, payment-provider account, or ongoing-cost guarantee is included. Free hosting/database tiers can have limits or change; confirm deployment, ownership, backups, and recurring-cost acceptance before live handover. Never record actual Wi-Fi credentials or other secrets in this PRD.

#### Handover checklist / owner input still needed

1. Confirm real menu names, descriptions, vegetarian/allergen details, prices, and approved photos.
2. Confirm brand spelling in Nepali and venue contact/address details.
3. Configure Wi-Fi credentials directly in the app only after deciding how they will be protected and distributed; do not store them in documentation.
4. Decide whether the guest Wi-Fi form should collect name, location, and date of birth, and define notice/consent, retention, and deletion before real use.
5. Confirm payment provider, tax/service-charge rules, and group-bill rounding/remainder policy before any payment integration.
6. Confirm hosting, staff roles, number of devices, data backup owner, and whether the restaurant accepts any recurring costs.
7. Do not use the current demo for live orders, confidential staff data, or actual payment settlement. Complete the deferred production controls above first.

---

## 1. PRODUCT DISCOVERY & RESEARCH

### 1.1 Nepal Market Context (2025‑12‑15)

#### 1.1.1 Mobile Money / Digital Wallets
- **eSewa and Khalti** dominate for small merchants; **neither publicly publishes merchant commission rates** — defined in individual contracts (APINepal 2026 cost breakdown).
- **Fonepay QR** (national QR system, effective 17 July 2025) is **free for merchants** on any transaction amount — no per‑transaction service charge. Domestic QR acceptance is free; cross‑network MDR ≈ 1.95%.
- **HamroLink** offers **0% commission** on eSewa/Khalti/Fonepay QR transactions; paid plans start at NPR 199/mo.
- **SajhaServe** plans start at NPR 400/mo (free 15‑day trial); bill‑split and offline‑first features included.
- **Merchant onboarding:** Fees vary by bank/institution for FonePay; confirm any bank‑specific MDR in writing before signing.

#### 1.1.2 Smartphone / Data Realities in Smaller Nepali Towns
- **39.0 million cellular connections** active early 2025 (~36–37% penetration; population ~33.5M).
- **Mobile internet dominant:** 29.11M broadband subscribers (mid‑April 2025); mobile broadband (3G+4G) = 25.98M (89% of all broadband).
- **4G/LTE coverage:** NTC's 4G reaches 741 of 753 local bodies, all 77 districts; Itahari has 4G coverage.
- **Average daily mobile data usage:** ~37 GB/smartphone/month ≈ 1,200 MB/day (Ericsson Mobility Report cited by NTC, 2025). Visual Capitalit reports 32 GB/month for India/Nepal/Bhutan (2024).
- **Takeaway:** Mobile data is primary channel for ~89% of Nepali broadband users. Image‑heavy menus should be optimized (thumbnails with text fallback); 1–2 MB per menu page visit is reasonable on 4G in Itahari.

#### 1.1.3 Google Maps Review Culture
- **Review‑link tools in use** (2025): QR Review Stand, GrowSEO custom tap card, Master Junction free generator, Retriever (.com.np), bill‑arrival placement on table tents/folders.
- **Google's policy:** Incentivizing or selectively asking only happy customers forbidden; focus on reducing friction.
- **Typical ask script:** "Finished your meal? Scan the QR on your table to leave a Google review in one tap" — placed on 60mm table tents or bill folders.

#### 1.1.4 Vegetarian Café Landscape in Itahari / Koshi Province
- **Rough count of 14 distinct vegetarian‑oriented cafés/restaurants** in Itahari (Nepal Menu, Exa.ai, Foodyas, checked 2025‑12‑15). See detailed table in original research.
- **Fully vegetarian count:** ~9–10 of 14.
- **No online evidence** of any existing QR table‑ordering system at these venues (as of Dec 2025). **Green‑field opportunity** for Shambhavi Eatery to be first in Itahari with purpose‑built in‑house system.

### 1.2 Competitor / Comparator Scan (8 platforms, 2025‑12‑15)

| Platform | Target Market | Key Features | Pricing (approx.) | 0% Commission? | Realistic for Solo Café? |
|---|---|---|---|---|---|
| **clickEAT Nepal** | 2,000+ eateries across Nepal | QR‑code menu, call‑waiter bell, live order tracking, GPS radar (≈50m), cloud CMS, multi‑language | NPR 1,000–1,500/mo Basic; NPR 3,000–4,500/mo Pro; NPR 5,000–10,000+/mo Enterprise | Not publicly disclosed | Possible but costly; min NPR 1,000/mo + possible per‑order fees. |
| **SajhaServe** | Nepali restaurants/cafés/hotels | Scan‑to‑order, shared table cart (bill split), straight‑to‑kitchen, offline‑first queuing, bill‑split, POS integration, NPR pricing, multi‑language | Free 15‑day trial / from NPR 400/mo | **Yes** (emphasized) | **Highly realistic** – lowest monthly cost; bill‑split addresses local pain point. |
| **HamroLink** | Nepal restaurants & cafés | 0% commission on eSewa/Khalti/Fonepay QR, free digital QR table menu setup, direct takeaway ordering, table reservations, printable QR codes, high‑res food photos, integrated payment links | From NPR 199/mo paid plans; free QR setup | **Yes** on supported wallets | **Most realistic** – cheapest monthly cost; 0% commission on 3 dominant Nepali wallets. |
| **Paytune** (India/Nepal) | Small restaurants & cafés in India & Nepal | QR‑code menu per table, guest orders + pays from phone, 0% commission, UPI/QR payment integration (Fonepay/Khalti/E‑Sewa), no special hardware, multi‑language support | ₹199–300/mo (≈ NPR 199–300); possible one‑time setup ≈ ₹1,000 | **Yes** | Realistic – pricing comparable to Nepali locals; 0% commission strong differentiator. |
| **qrtablemenu.in** (India) | Indian restaurants/cafés | Flat pricing, no contracts/hidden fees | Starter (1‑15 QRs): ₹1,399/12mo ≈ NPR 1,700/12mo; Growth (15‑50 QRs): ₹3,499/12mo ≈ NPR 3,400/12mo; Pro Enterprise (50‑100 QRs): ₹5,999/12mo ≈ NPR 7,200/12mo | 0% on some plans; others charge 3‑8% per‑order | Less realistic – higher annual cost; designed for larger Indian operations. |
| **MenuTap** (India) | Indian restaurants | Free QR ordering platform; 0% commission | Starter ₹0/mo; Growth ₹399/mo; Pro AI ₹799/mo | **Yes** | Possible but India‑focused; features may not map 1:1 to Nepali context. |
| **Nomster** (India) | Indian restaurants | 0% commission (Razorpay settles); 30‑day free trial, then ₹999/mo or ₹9,999/yr per outlet | ₹999/mo or ₹9,999/yr | **Yes** (0% commission) | Possible but Razorpay‑dependent; less relevant for pure Nepali wallet context. |

**Key observations (2025‑12‑15):**
- **Price range:** Monthly subscriptions from NPR 199–400 for basic plans; annual plans from ~NPR 1,700 upwards.
- **Commission:** Most platforms advertise **0% commission** on orders; revenue from monthly subscriptions instead — key differentiator vs. delivery aggregators (20‑30% commission).
- **Bill‑split / group features:** Only SajhaServe and clickEAT explicitly mention shared table cart / bill‑split. Local pain point (paper math, awkwardness).
- **Offline‑first:** SajhaServe is the only one documented as offline‑first (queues locally, syncs when connectivity returns). Important for Itahari where internet can be spotty.
- **Kitchen display integration:** Only clickEAT and HamroLink mention kitchen display or real‑time ticket forwarding; our PRD already includes kitchen display board (S8), so in‑house build aligns with this feature set.

### 1.3 Product Differentiation for Shambhavi Eatery (In‑House Build vs. Alternatives)

| Dimension | Doing Nothing (paper menus) | Commercial QR Menu Service (e.g., clickEAT, SajhaServe) | **In‑House Build (this project)** |
|---|---|---|---|
| **Cost** | $0 upfront; high recurring cost of printed menu re‑runs, lost orders, manual bill‑splitting | NPR 199–1,000+/mo subscription + possible per‑order fees; annual contract | **Near‑zero marginal cost** after Phase 1 (hosting + domain). Owner pays once for QR tent printing. No recurring SaaS fee. |
| **Data ownership** | None – order info lives in staff memory/checkbook | Limited – platform owns the CMS data; export may cost extra or not include dish‑level P&L | **Owner gets full dish‑level sales data, kitchen stage times, request patterns** from day one. Data exported to PostgreSQL; owner controls every byte. |
| **Control / flexibility** | Menu changes require re‑print; prices/availability manually updated | Menu changes go through platform CMS; some limit number of items/edits per month; platform can change pricing/terms | **Full control** – owner edits menu, prices, availability, photos in real time via admin UI; no third‑party gate; QR codes re‑print only when table numbers change. |
| **Group bill split** | Awkward paper math; rarely done; friction causes abandoned checks | Some platforms (SajhaServe, clickEAT) offer split; but depends on their CMS and may have per‑person limits | **Built‑in group split** (PRD G7): host creates group, members join via QR/link, per‑person contribution clamped to balance; zero extra cost if under‑used; cheap to enable live in Phase 2. |
| **Kitchen visibility** | Staff shouting orders; no transparency | Some (clickEAT, HamroLink) offer live tracking; but guest‑facing view may be limited | **Full kitchen display board** (PRD S8) + guest‑facing status (Received→Preparing→Ready→Served) with ETA. Differentiator: "You can see your food as it's being cooked". |
| **Bilingual support** | Possible but expensive to print two‑menu versions | Platform may offer multi‑language; quality varies; often English‑only admin | **EN+NE bilingual from Day 1**. Noto Sans/Devanagari subsets built into UI; printed tents in both scripts. |
| **Payment integration** | Cash only; no digital options | eSewa/Khalti/Fonepay QR integration possible but behind platform's API; fees may apply | **Flexible payment paths** (PRD G4): cash, online (demo→P3), hybrid, split. Architecture keeps payment provider behind interface (Phase 3); owner can choose provider per availability. |
| **Review linkage** | Handwritten feedback card; low response rate | Some platforms offer review link QR; may be extra cost or buried in higher tier | **Review prompt built‑in** (PRD G11): after `Served`, tracking invites review; shareable Google‑review link with copy‑link action for staff. Owner controls the link and can place it anywhere (table tent, bill, receipt). |

**Bottom‑line differentiation statement:**
> *"Shambhavi Eatery's in‑house QR table‑ordering system gives the owner dish‑level sales data and kitchen transparency that no commercial SaaS service provides at any price — and at near‑zero marginal cost vs. NPR 200–1,000/mo subscriptions. The system is bilingual, supports group bill‑split (a genuine local pain point), works offline‑first for Itahari's variable connectivity, and lets the owner control every aspect of the menu and pricing without platform gatekeepers. The unique differentiator is the kitchen‑status story: guests can see their food being prepared, right from their table."*

### 1.4 Risks Specific to Nepal (Mapped to PRD §12)

| Risk | Detail | Mitigation (from PRD / research) |
|---|---|---|
| **Internet reliability in Itahari** | 4G covers 741/753 local bodies; but small towns can have intermittent connectivity, especially indoors. ([NTC 4G coverage](https://www.ntc.net.np/services/4g-lte-network), checked 2025‑12‑15). | **Offline‑first architecture** (SajhaServe pattern; PRD X2: 2G/3G‑tolerant, lazy images, text fallback without photos). Cache menu locally; queue orders; sync when connectivity returns. |
| **Staff digital literacy** | Not all staff may be comfortable with phones/apps; fear of "broken" system. | **Week‑1 discipline** (GTM §3): all orders entered even if hand‑taken initially; one device at counter + one at kitchen, assigned by name. Train with simulated service (PRD risk #5). |
| **Guest phone‑data costs** | Even though avg is ~1.2 GB/day, some users have limited data plans; large menu images could discourage scanning. | **Optimize image weight** (PRD X2: 2G/3G‑tolerant, text fallback without photos). Use thumbnails with text descriptions; lazy‑load photos. Keep menu HTML‑based, not image‑only. |
| **Card‑payment vs eSewa/Khalti QR vs cash‑first culture** | Nepal is still cash‑pre‑dominant for small purchases; card acceptance limited outside Kathmandu. eSewa/Khalti QR growing but not universal. ([APINepal 2026 breakdown](https://apinepal.com/blog/payment-gateway-fees-in-nepal-2026-complete-cost-breakdown-for-businesses), checked 2025‑12‑15). | **Build all four payment paths** (PRD G4): cash (always supported), online (P3, provider‑chosen), hybrid (reserve now/settle at counter), split. Default to cash in v1; add digital options in Phase 2/3. Confirm provider with owner's accountant (PRD risk #2). |
| **Review‑link culture** | Review QR codes on tables are not yet widespread in Itahari's small cafés (our directory scan found no examples). Staff may not know to ask guests. | **Train staff** (GTM §3 Week‑1 script): "Finished? Scan the QR to leave us a Google review." Use the **QR Review Stand** or **Master Junction** pattern (see §4.3). |
| **Google review policy compliance** | Offering incentives (free dessert/discount) for reviews violates Google's policy. | **Incentive‑free approach**: simply ask ("Finished your meal? Scan the QR to leave us a Google review in one tap"). All provider guides stress this ([QR Review Stand](https://qrreviewstand.com/), [Master Junction](https://www.masterjunction.com.np/tools/google-review-qr/), checked 2025‑12‑15). |

### 1.5 Success Metric Benchmarks (Conservative, Nepal‑scoped)

| Metric | Target (90‑day post‑launch) | Source / Label |
|---|---|---|
| Scan‑to‑order conversion (QR vs hand‑taken) | ≥ 70% of tables | Same as PRD §11; estimate – same as master PRD |
| Median guest scan‑to‑submission | ≤ 3 min | Same as PRD §11; estimate – assumes optimized menu weight (~1–2 MB) on 4G |
| Guest requests via app vs shouted | ≥ 50% of requests | Same as PRD §11; estimate – lower than global norms but realistic for first‑time users in smaller town |
| Kitchen first‑action latency (Received → Preparing) | ≤ 5 min | Same as PRD §11; estimate – based on single‑café kitchen workload |
| Group bills split via app vs at counter | ≥ 30% of group visits | Same as PRD §11; estimate – bill‑split is a known pain point |
| Staff dashboard adopted by all roles | 100% (≤2 devices) | Same as PRD §11; hard target – if not met by Week 2, revisit usability |
| Kitchen display actively used (not just mobile board) | 100% of pilot services | Same as PRD §11; differentiate: staff should tap the board to advance status |
| Post‑meal reviews via app link | ≥ 20% of served orders | Same as PRD §11; estimate – lower than global averages but achievable with QR‑review link placed on table tent at bill arrival (per Nepal review‑link culture) |

**Notes on benchmark provenance:**
- Most targets carried forward from existing PRD (§11) which was written for this project.
- Where PRD says "estimate vs sourced data," each is flagged.
- The 70% scan‑conversion and ≤3 min scan‑to‑submission targets are the most aggressive; should be treated as stretch goals with conservative baseline being 50% conversion and ≤5 min scan‑to‑submission in first 30 days.
- All targets should be validated with real data after Phase 1 pilot (Weeks 1–2) and adjusted before 90‑day review.

### 1.6 References (Full list in original research‑market.md §6)
- 35+ sources verified 2025‑12‑15, including Fonepay fees, APINepal cost breakdown, DataReportal Nepal stats, NTC 4G coverage, Ericsson mobility data, competitor pricing, Itahari café directory (14 venues), QR-review tools, etc.

---

## 2. COMPETITOR ANALYSIS

### 2.1 Detailed Platform Profiles (8 competitors)

**1. clickEAT Nepal** — NPR 1,000–1,500/mo Basic; features: QR‑code menu, call‑waiter bell, live order tracking with GPS radar (~50m), cloud CMS, multi‑language. Minimum NPR 1,000/mo + possible per‑order fees. No free tier.

**2. SajhaServe** — From NPR 400/mo (free 15‑day trial). Features: scan‑to‑order, shared table cart (bill split), straight‑to‑kitchen, offline‑first queuing, bill‑split/shared checkout, POS integration, NPR pricing, multi‑language. **Highly realistic** for solo café; lowest monthly cost.

**3. HamroLink** — From NPR 199/mo paid plans; free QR setup. Features: 0% commission on eSewa/Khalti/Fonepay QR, free digital QR table menu setup, direct takeaway ordering, table reservations, printable QR codes, high‑res food photos, integrated payment links. **Most realistic** – cheapest monthly cost; 0% commission on the 3 dominant Nepali wallets.

**4. Paytune** (India/Nepal) — ₹199–300/mo (≈ NPR 199–300); 0% commission on orders; processing fees via UPI/QRs may apply (typically 1‑2%). Realistic for solo café; pricing comparable to Nepali locals.

**5. qrtablemenu.in** (India) — Starter (1‑15 QRs): ₹1,399/12mo ≈ NPR 1,700/12mo; Growth (15‑50 QRs): ₹3,499/12mo ≈ NPR 3,400/12mo; Pro Enterprise (50‑100 QRs): ₹5,999/12mo ≈ NPR 7,200/12mo. 0% commission on some plans; others charge 3‑8% per‑order. Less realistic – higher annual cost; designed for larger Indian operations.

**6. MenuTap** (India) — Free QR ordering platform; 0% commission; Starter ₹0/mo, Growth ₹399/mo, Pro AI ₹799/mo. Possible but India‑focused; features may not map 1:1 to Nepali context.

**7. Nomster** (India) — 0% commission (Razorpay settles); 30‑day free trial, then ₹999/mo or ₹9,999/yr per outlet ≈ NPR 999/mo or NPR 9,999/yr. Possible but Razorpay‑dependent; less relevant for pure Nepali wallet context.

### 2.2 Differentiation Matrix (Shambhavi In‑House vs. Competitors)

| Dimension | Doing Nothing (paper menus) | Commercial QR Menu Service | **In‑House Build** |
|---|---|---|---|
| **Cost** | $0 upfront; high recurring cost of printed menu re‑runs, lost orders, manual bill‑splitting | NPR 199–1,000+/mo subscription + possible per‑order fees; annual contract | **Near‑zero marginal cost** after Phase 1 (hosting + domain). Owner pays once for QR tent printing. No recurring SaaS fee. |
| **Data ownership** | None – order info lives in staff memory/checkbook | Limited – platform owns the CMS data; export may cost extra or not include dish‑level P&L | **Owner gets full dish‑level sales data, kitchen stage times, request patterns** from day one. Data exported to PostgreSQL; owner controls every byte. |
| **Control / flexibility** | Menu changes require re‑print; prices/availability manually updated | Menu changes go through platform CMS; some limit number of items/edits per month; platform can change pricing/terms | **Full control** – owner edits menu, prices, availability, photos in real time via admin UI; no third‑party gate; QR codes re‑print only when table numbers change. |
| **Group bill split** | Awkward paper math; rarely done; friction causes abandoned checks | Some platforms (SajhaServe, clickEAT) offer split; but depends on their CMS and may have per‑person limits | **Built‑in group split** (PRD G7): host creates group, members join via QR/link, per‑person contribution clamped to balance; zero extra cost if under‑used; cheap to enable live in Phase 2. |
| **Kitchen visibility** | Staff shouting orders; no transparency | Some (clickEAT, HamroLink) offer live tracking; but guest‑facing view may be limited | **Full kitchen display board** (PRD S8) + guest‑facing status (Received→Preparing→Ready→Served) with ETA. Differentiator: "You can see your food as it's being cooked". |
| **Bilingual support** | Possible but expensive to print two‑menu versions | Platform may offer multi‑language; quality varies; often English‑only admin | **EN+NE bilingual from Day 1**. Noto Sans/Devanagari subsets built into UI; printed tents in both scripts. |
| **Payment integration** | Cash only; no digital options | eSewa/Khalti/Fonepay QR integration possible but behind platform's API; fees may apply | **Flexible payment paths** (PRD G4): cash, online (demo→P3), hybrid, split. Architecture keeps payment provider behind interface (Phase 3); owner can choose provider per availability. |
| **Review linkage** | Handwritten feedback card; low response rate | Some platforms offer review link QR; may be extra cost or buried in higher tier | **Review prompt built‑in** (PRD G11): after `Served`, tracking invites review; shareable Google‑review link with copy‑link action for staff. Owner controls the link and can place it anywhere (table tent, bill, receipt). |

### 2.3 Bottom‑line Differentiation Statement
> *"Shambhavi Eatery's in‑house QR table‑ordering system gives the owner dish‑level sales data and kitchen transparency that no commercial SaaS service provides at any price — and at near‑zero marginal cost vs. NPR 200–1,000/mo subscriptions. The system is bilingual, supports group bill‑split (a genuine local pain point), works offline‑first for Itahari's variable connectivity, and lets the owner control every aspect of the menu and pricing without platform gatekeepers. The unique differentiator is the kitchen‑status story: guests can see their food being prepared, right from their table."*

---

## 3. SOFTWARE REQUIREMENTS SPECIFICATION

### 3.1 Functional Requirements (Full Catalog)

**Priority legend:** P0 = Must Have (Phase 1) · P1 = High Priority (Phase 2) · P2 = Medium (Phase 3 deferred) · P3 = Optional / Future
**Status note:** These are target requirements. What is actually implemented in the current frontend demo is recorded in §0.8; an item listed here is not automatically complete or production-ready.

#### 3.1.1 Guest Functional Requirements (G1–G12)

| ID | Requirement | Priority | Evidence / Implementation |
|---|---|---|---|
| **G1** | Scanning a table QR lands the guest on that table's menu, no login. Invalid/removed table shows the "QR expired" state with help + phone number (tel: link). | P0 | `getRequestedTable()` (App.tsx:85-96); expired-table notice component (App.tsx:597-604). |
| **G2** | Menu: categories, 100% vegetarian badge, dish photos (lazy‑loaded, text fallback without photos), NPR prices, tags (Guest favorite etc.), availability hidden server‑controlled (demo: staff toggles). | P0 | `menuSeed` (6 items, App.tsx:112-177) + `loadMenuItems()` (replace sample data with owner‑confirmed content before Phase 1). |
| **G3** | Cart + quantity control, per‑table cart, order note field ("anything the kitchen should know"). | P0 | `changeQuantity()`, `QuantityControl` component (App.tsx:640-646); cart state (App.tsx:340-357). |
| **G4** | Checkout with 4 settlement paths: cash, online (demo until Phase 2), hybrid (reserve now, settle at counter), split with friends. | P0 (cash/split); P1 (online UI) | `placeOrder()` (App.tsx:371-379) maps payment method; `paymentMethod` state (App.tsx:438). |
| **G5** | Order tracking: Received→Preparing→Ready→Served with progress bar, ETAs, receipt view; quantities adjustable while `Received`. | P0 | 4‑step progress track (App.tsx:647-682); `changePlacedQuantity()` (App.tsx:420-433). |
| **G6** | "Call your server" with 5 fixed reasons (question, extras, water, bill, other) → staff requests queue. | P0 | `<select>` with 5 options (App.tsx:622-632); requests panel (App.tsx:589-603). |
| **G7** | Group split: host creates group for the table; members join via QR/link; per‑person contribution clamped to remaining balance; "still to cover" updates live. | P0 local · P1 cross‑device | Members list + contribution inputs (App.tsx:540-572); `contributions` state clamps (audit verification). |
| **G8** | Bilingual UI toggle EN/नेपाली; complete guest-facing translation and correct Nepali menu content. | P0 | Language toggle is implemented; translation coverage and owner-approved Nepali menu content still require verification. |
| **G9** | Venue strip: address + Google Maps link, phone, accessibility & community badges (wheelchair‑accessible, LGBTQ+ friendly). | P0 | `mapsUrl = 'https://maps.app.goo.gl/YNP6GGc11MXMy7bs7'` (App.tsx); printed counter sign carries same info. |
| **G10** | Re‑openable table selection for the demo (`?table=N`), replaced by signed QR tokens in Phase 2. | P0 | `getRequestedTable()` validates `1 ≤ number ≤ maxTableCount (999)` and checks against `tableConfig.numbers` (App.tsx:85-96). |
| **G11** | **Review prompt (P1):** after order `Served`, tracking screen invites review; shareable Google‑review link with a **copy‑link** action so staff can share the URL (e.g., by SMS) for guests who missed it. No in‑app star form in v1 — review lives on Google for discoverability. | P1 | Google Review link stored on `restaurant.google_review_url` (backend config, deferred P2). Copy‑link button in Tracking component. |
| **G12** | Guest Wi-Fi access: guest enters name, location, and date of birth, then receives a QR for the locally configured SSID/password. | P0 demo | Guest form and QR are implemented locally. No captive portal or cross-device settings sync. The purpose, notice/consent, and retention for personal details must be decided before real collection. |

#### 3.1.2 Staff Functional Requirements (S1–S10)

| ID | Requirement | Priority | Evidence / Implementation |
|---|---|---|---|
| **S1** | Live orders board: filter by status (`All`/`Received`/`Preparing`/`Ready`), order age, items + kitchen notes, one‑tap status advance; status changes reflect on guest screens. | P0 local · P1 realtime | `advanceOrder(order)` (App.tsx:359-366); filter tabs (App.tsx:564-587); demo figures hardcoded ("NPR 12,480" sales today, "14 min" avg kitchen time; audit finding #2: replace with real API data). |
| **S2** | Guest requests queue: arrive, assign, resolve; request count badge; rate‑limit and deduplicate repeated taps. | P0 local · P1 | Requests panel with resolve button filtering requests (App.tsx:589-603); rate‑limit not implemented P1. |
| **S3** | Menu & availability admin: add/edit/**pause**/delete vegetarian items, veg‑confirm checkbox, category + price management. | P0 | Full admin form: price input, category select, image URL, `vegetarianConfirmed` required checkbox (App.tsx:467-526). Availability toggle switches item between guest‑visible/hidden. |
| **S4** | Tables & QR: add/renumber/remove tables, print one table's QR code on demand; renumbering invalidates old code (existing guard text preserved). | P0 local · P1 signed tokens | `addTable()`, `deleteTable()`, `saveTableNumber()` (App.tsx:460-496); `data-print-table` attribute triggers `window.print()` on Print QR button. |
| **S5** | Dashboard and service metrics: open orders, served-order totals, tables in service, requests/new orders, recent orders, and quick links. | P0 demo · production metrics deferred | Dashboard and service metrics use browser-local/sample records. They are not verified daily sales or performance data. |
| **S6** | Staff workspace access: demo-only shared passcode gate in the frontend; production requires authenticated staff identities and server-enforced roles. | P0 demo / blocked for live use | `demoPasscode` is present in client code and shown in the UI. It is not secret or an authorization boundary; see §0.8 and §7.1. |
| **S7** | Bill settlement: staff marks check settled (cash/hybrid) from staff side; staff can view & print the guest check. | P0 | Not a separate UI component in v1; cash/hybrid intent recorded at order time; print‑check action maps to `window.print()` of current view with `@media print` CSS added (PRD §9). |
| **S8** | **Kitchen display board:** local demo stages `Received → Preparing → Ready → Served`; served orders leave the active board and remain in local records. | P0 demo · realtime/production flow deferred | Implemented in the browser app. No kiosk authentication, server queue, or automatic cross-device updates. |
| **S9** | **Daily summary and records:** local order totals, top dishes, settlement-choice mix, CSV/print; kitchen can view daily records and admin can view all records. | P0 demo · authoritative reporting deferred | Implemented from local browser data. Not an accounting report; average kitchen time is a sample estimate. |
| **S10** | ~~WhatsApp alerts~~ **Deferred** — dashboard + daily summary (S9) cover visibility for one venue; revisit only if owner reports missed orders off‑hours. | Deferred | No Meta Cloud API integration P1. Backend keeps a `NotificationProvider` sketch (outbox‑fired, template IDs on `restaurant`) for possible future revisit. |

#### 3.1.3 Cross‑cutting Functional Requirements (X1–X7)

| ID | Requirement | Priority | Notes |
|---|---|---|---|
| **X1** | Every screen usable at 360px width, thumb‑reachable primary actions. | P0 | Mobile‑first CSS (`src/index.css` already has `min-width: 320px` on body). Touch targets ≥44px (existing button styles grow on mobile via media query). |
| **X2** | 2G/3G‑tolerant: lazy images, UI functional without photos, no hard dependency on connectivity for browsing once loaded. | P0 | `loading="lazy"` on `<img>` tags (to be added per audit finding #11). Menu HTML‑based, not image‑only. Images from `photo()` unsplash URLs; thumbnails with text fallback. |
| **X3** | All money in integer NPR (rupees only in UI; paisa support in data model). | P0 | `money(amount)` formatter: `NPR ${Math.round(amount).toLocaleString('en-IN')}` (App.tsx:72). All prices stored as integer cents/paisa in the data model (audit §1.3). |
| **X4** | Clear "demo" labeling anywhere local persistence stands in for production (keep existing notice patterns). | P0 | `demo-notice` div throughout staff sections (App.tsx:483, 545, 575, 623): "Menu edits are saved in this browser demo. Confirm each new dish is vegetarian before publishing it to guests." |
| **X5** | Group split contributions clamp at remaining balance; no negative values; overpay inputs ignored silently. | P0 | Contribution inputs: `max(0, min(splitBill - contributionTotal + current[name], maxPossible))` (audit verification). |
| **X6** | Print one table's QR code at a time; renumbering invalidates old QR; print a replacement after changing table numbers. | P0 | `data-print-table` attribute on each QR card (App.tsx:498-511). Warning modal on renumber: "Changing a table number invalidates its old QR link. Print a new QR code after saving." |
| **X7** | Review prompt (G11) copy‑link action opens link in new tab; staff can also copy to clipboard. | P1 | `ReviewPrompt` component (proposed): `onCopy` → `navigator.clipboard.writeText(link)` + toast "Link copied"; `onOpen` → `window.open(link, '_blank')`. |

#### 3.2 Non‑Functional Requirements (Full Catalog)

| Category | Requirement | Measurement / Target |
|---|---|---|
| **Performance** | Page load < 3s on 3G (≈ 1.2 GB/day avg data, 4G in Itahari). | `Time to first byte` < 500ms; `Speed Index` < 3000 (lab). |
| **Responsiveness** | 360px mobile‑first; all interactions usable at 360px; layout shifts < 2px on locale switch. | Media query `@media (max-width: 720px)` for mobile stack; Devanagari layout shift < 2px (font‑line‑height +20% for Devanagari). |
| **Accessibility** | ≥44px touch targets; `aria-live="polite"` on order progress; status pills never rely on color alone; `lang="ne"` on Devanagari strings; focus‑visible outlines (index.css: `outline: 3px solid #9ab294`); `role="dialog"` with `aria-modal="true"`; ESC key closes modals. | Axe-core audit target: 0 critical violations. |
| **Reliability** | Offline‑first: menu cached locally; orders queued if connectivity lost; sync on reconnect. | Service Worker (optional P2) or localStorage queue; `window.addEventListener('online')` triggers refetch. |
| **Security** | HTTPS everywhere; staff auth + role checks on every write (Phase 2); QR tokens high‑entropy, store hash, revocable/rotatable; CSP `default-src 'self'; img-src data: https:;`. | Penetration test P3; threat model documented. |
| **Maintainability** | No component > 150 lines of logic; all `localStorage` writes go through `useLocalStorage()` hook with version tag; TypeScript strict mode; oxlint passes (in Linux env). | Code churn < 10% per sprint; `any` casts reduced by 50% vs current App.tsx. |
| **Data Privacy** | The demo Wi-Fi form requests guest name, location, and date of birth; its values are held in frontend state for the QR flow and are not an account system. Live collection is not approved until necessity, notice/consent, retention, and deletion are decided. Payment card data is not collected. | Do not use real personal data in the demo; document retention and privacy controls before any live collection. |
| **Scalability** | Single‑venue start; modular monolith API + PostgreSQL; can scale to 2‑3 tables before horizontal split. | Connection pool ≤ 20; order write latency < 200ms on modest VM (2 vCPU, 4GB RAM). |

#### 3.3 User Roles & Permissions (Full)

**Current-state warning:** The role matrix below describes intended product permissions, not enforced permissions in this frontend. The present Admin/Kitchen selector and shared passcode are client-side demo controls only; the employee roster does not create accounts. See §0.8 and §7.1.

| Role | Permissions (P = Permit, R = Read, W = Write, A = Admin) | Phase Available |
|---|---|---|
| **Guest** | Table‑scoped; no login; anonymous. | **P** Browse menu (categories, photos, NPR prices, tags, localized `{en,ne}`).<br>**P** Add items to cart + adjust quantities (while order `Received`).<br>**P** Checkout with 4 payment paths: cash, online (demo), hybrid (reserve now/settle at counter), split with friends.<br>**P** Track order through 4‑state progress (Received→Preparing→Ready→Served) with receipt view.<br>**P** Submit "call your server" request (5 fixed reasons, quick‑tap select).<br>**P** Join group split (host creates, members join via QR/link, per‑person contribution clamped).<br>**P** Leave review after `Served` (shareable Google‑review link, copy‑link action). | P0 (all guests, no login). |
| **Server** | Intended production role; not a separate authenticated identity in the demo. | Planned access to assigned orders and guest requests only. Current frontend has no server-side role checks. |
| **Kitchen** | Demo view selected through the same shared client-side gate; not a protected kiosk account. | **R** View and advance local demo orders; daily records are browser-local. Production kitchen authorization and device policy are deferred. |
| **Manager / Owner** | Admin tools are available through the demo UI; the passcode is public and does not restrict a determined app user. | **R/W** Dashboard, orders, requests, menu, tables/QRs, Wi-Fi settings, employee roster, summaries, and records in local demo state. Production authentication, authorization, audit trail, and data persistence are deferred. |

### 3.4 Use Cases (Full)

- **UC1:** Guest scans table QR → menu loads → adds items + quantities → checkout (cash) → order tracking → status advances → group split if needed → review link after `Served`.
- **UC2:** Server views live orders board → filters to `Received` → taps advance on oldest order → guest tracking screen updates → order moves to `Preparing`.
- **UC3:** Kitchen display board auto‑receives new order into `New` column → cook taps card to `In prep` → `Plating` → `Ready` → guest screen "come on up" + bill view.
- **UC4:** Manager opens daily summary at close → views totals, top dishes, settlement mix → exports CSV → prints report for owner review.
- **UC5:** Guest taps "Leave review" on tracking screen after `Served` → Google review link opens in new tab + copy‑link copies URL → staff can share via SMS.

### 3.5 Assumptions & Constraints (Full)

**Assumptions:**
- Owner confirms final menu content and pricing before Phase 1 merge.
- 1 kitchen kiosk device will be available on the floor (landscape tablet, no login, kiosk‑locked).
- Staff will adopt the orders board in Week‑1 discipline dry‑run (all orders entered even if hand‑taken initially).
- Google review live URL will be provided by owner for G11; without it, G11 degrades to an in‑app "Thank you" only.
- WiFi SSID + captive portal URL are owner‑configured and stored on the `restaurant` config (P2 feature).
- Split‑bill remainder policy: "last‑settled‑or‑host‑covers" (to be confirmed with owner; default: host covers any rounding/abandoned remainder).

**Constraints:**
- Single venue only (no multi‑tenant SaaS).
- 100% vegetarian menu; no non‑vegetarian support in v1.
- Closes 8 PM; no lunch/dinner menu split in v1.
- No native mobile app; responsive web only.
- No POS two‑way sync (POS integration optional P3).
- Demo mode must work fully offline (no backend dependency).
- All money integer NPR; no paisa-level precision in UI (paisa supported in data model per architecture doc).
- Bilingual EN+NE; Noto Sans/Serif Devanagari fonts loaded as subsets.

### 3.6 Dependencies (Full)

| Dependency | Type | Notes |
|---|---|---|
| Owner‑confirmed menu content | External | 6 sample items in `menuSeed` must be replaced with real dishes/prices/photos before Phase 1. |
| Google review live URL | External | Required for G11; without it, demo shows static "Thank you" page. |
| Payment provider (Phase 3) | External | eSewa/Khalti/Fonepay QR — confirm with owner's accountant & Itahari availability. |
| WiFi SSID / captive portal (P2) | External | Owner‑configured; no implementation in v1. |
| Backend API + PostgreSQL | Infrastructure | Phase 2; modular monolith per `docs/architecture.md` §2‑§7. |
| npm/node build environment | Tooling | Current environment: Windows host; native binaries (typescript, oxlint, vite/rolldown) are Linux‑built; cannot verify `npm run build` locally (audit finding #4). Requires Linux host or win32 rebuild. |
| Noto Sans/Serif Devanagari fonts | Dependency | Subset fonts loaded via `font-display: swap` in `index.css`; Latin + Devanagari unicode‑range splits keep payload < 50KB. |

### 3.7 Open Issues (Owner Decision Required)

1. Final menu/prices/photos (6 sample items → real content).
2. Nepali spelling of **शम्भवि** (brand name on printed tents).
3. Payment provider for Phase 3 (eSewa/Khalti/Fonepay QR).
4. Split‑bill remainder policy (rounding/tip/abandoned‑remainder).
5. WiFi SSID + captive portal URL (P2 feature).
6. Google review live URL (G11).
7. Staff device count on floor (assumed 2 + 1 kiosk; to validate Week‑1 pilot).
8. Whether to implement `?group` URL param reader (audit finding #5; low priority P3).

---

## 4. USER ROLES & PERMISSIONS

### 4.1 Role‑Permission Matrix

**Current-state warning:** This matrix describes intended roles and permissions. In the current prototype, Admin/Kitchen are selectable UI modes behind a shared client-side demo gate; permissions are not enforced by a server.

| Role | Scope | Permissions (P = Permit, R = Read, W = Write, A = Admin) | Phase Available |
|---|---|---|---|
| **Guest** | Table‑scoped; no login; anonymous. | **P** Browse menu (categories, photos, NPR prices, tags, localized `{en,ne}`).<br>**P** Add items to cart + adjust quantities (while order `Received`).<br>**P** Checkout with 4 payment paths: cash, online (demo), hybrid (reserve now/settle at counter), split with friends.<br>**P** Track order through 4‑state progress (Received→Preparing→Ready→Served) with receipt view.<br>**P** Submit "call your server" request (5 fixed reasons, quick‑tap select).<br>**P** Join group split (host creates, members join via QR/link, per‑person contribution clamped).<br>**P** Leave review after `Served` (shareable Google‑review link, copy‑link action). | P0 (all guests, no login). |
| **Server** | Intended staff role; no authenticated server identity in the current demo. | Planned least-privilege access to assigned orders and guest requests; admin actions must be excluded unless owner-approved. | Planned; server-side authorization required. |
| **Kitchen** | Current UI mode shares the same demo gate and browser-local data; no kiosk account is implemented. | **R/W demo** View and advance local orders; view daily records. Production permissions must be enforced server-side. | P0 demo UI; production role deferred. |
| **Manager / Owner** | Current Admin mode is a frontend view, not a protected account. | **R/W demo** Dashboard, orders, requests, menu, tables/QRs, Wi-Fi settings, employee roster, summaries, and records in local browser state. | P0 demo UI; production authentication and authorization deferred. |

### 4.2 Permission Cross‑Cutting Rules

| Rule | Description |
|---|---|
| **R1** | Guest state never persists across browsers/phones — each device is independent (existing `localStorage` behavior, per PRD X4). |
| **R2** | Production rule: Server/Kitchen permissions must be scoped to the active restaurant. This is not enforced by the current demo. |
| **R3** | Production rule: Manager/Owner write access to menu/table/config fields and read access to order/guest data must be enforced by server-side roles. |
| **R4** | The `?group` URL param is **not** an authorization boundary — it is a convenience for the host (audit finding #5). Group state (`members`, `contributions`) is local‑only in Phase 1. |
| **R5** | All `localStorage` writes are versioned (`storageKey = 'shambhavi-demo-state-v1'`, `tableConfigStorageKey = 'shambhabi-table-config-v2'`); migration guards on load (App.tsx:103-128). |

### 4.3 Role‑Summary Table (One‑Line)

| Role | What They Can Do | P0? | P1? | P2? |
|---|---|---|---|---|
| **Guest** | Scan → order → track → split → review | Yes | — | — |
| **Server** | View/advance orders, resolve requests, edit menu items | Yes (passcode) | Yes (auth) | Yes |
| **Kitchen** | Receive orders on kiosk, advance status, view notes | Yes (kiosk) | — | — |
| **Manager/Owner** | Full admin: menu, tables, daily summary, config, audit | Yes (passcode) | Yes (config) | Yes |

### 4.4 Role‑Journey Highlights (Brief)

- **Guest Journey:** Scan QR → browse menu → add items + quantities → checkout (payment choice) → order tracking → status advances (kitchen) → group split if needed → review link after `Served`.
- **Server Journey:** Login (passcode) → live orders board → filter by status → advance oldest order → resolve guest requests → pause menu item if out of stock → view daily metrics.
- **Kitchen Journey:** Kiosk auto‑receives new order into `New` column → tap to `In prep` → `Plating` → `Ready` → guest screen auto‑updates → tap `Ready` also triggers optional alert (deferred).
- **Manager Journey:** Login (passcode) → dashboard → daily summary report → CSV export → menu edits (add/pause/delete) → table renumber/remove → configure WiFi/Google review URL (P2) → view audit trail.

---

## 5. USER FLOWS & USE CASES

### 5.1 User Flows (F1–F9)

**F1 — Scan to First Order (≤3 min target)**
- Guest scans QR → URL `?table=N` loads → menu page (default landing) → taps dish → `QuantityControl` → cart sidebar updates → taps **"Review & pay"** → **Checkout modal** with 4 payment paths → selects payment → order sent to kitchen → status = `Received` → navigates to **Tracking** page.

**F2 — Track & Amend**
- While order status = `Received`, quantity controls appear on receipt lines → taps `‑` / `+` → `changePlacedQuantity()` updates cart + order total + toast "Order quantity updated" → if kitchen advances status to `Preparing`, quantity controls disappear (client‑side guard).

**F3 — Split the Bill**
- Guest taps **"Split with friends"** on checkout → group page loads → host adds people by name → each person sees contribution input clamped to remaining balance → host can remove members → contributions re‑clamp → host taps **"Settle"** → final summary shown; **"Copy link"** action available for guests who missed the initial share.

**F4 — Call Your Server**
- Guest taps **"Call your server"** bell button → modal opens with 5‑reason select (question, extras, water, bill, other) → guest selects reason → taps **"Send to our team"** → staff requests queue updates → guest sees toast "Your server has been notified" → modal closes.

**F5 — Staff: Run a Service**
- Server opens **Live Orders** board → oldest `Received` order first → taps **"Start preparing"** → status advances to `Preparing` → guest tracking screen updates (optimistic) → taps **"Mark ready"** on `Preparing` order → status advances to `Ready` → guest screen "come on up" + kitchen display board card moves to `Ready` column → taps **"Mark served"** on `Ready` order → status advances to `Served` → order drops off live board, remains in daily summary.

**F6 — Staff: Set Up the Floor**
- Manager opens **Tables & QR** admin page → current table numbers listed → **"Add table"** → new table gets next sequential number + printed QR card preview → **"Renumber"** → types new number → confirmation modal: "Changing a table number invalidates its old QR link. Print a new QR code after saving." → if confirmed, table numbers array updated; if current table in use, guest prompted to choose new table → **"Remove table"** → confirmation: "Remove table X? Its printed QR code will no longer be valid." → if confirmed, table removed; if current, guest prompted to select new table → can print a single table's QR at any time via Print QR button → `window.print()`.

**F7 — Kitchen: Run the Prep Line (S8)**
- Kitchen display board (kiosk, fullscreen, kiosk‑locked) auto‑receives new order into `New` column → 4 vertical columns: `New` → `In prep` → `Plating` → `Ready` → cook taps a card to advance to next column → when card reaches `Ready` → guest tracking screen auto‑updates to "Your order is ready. Come on up." + bill view → (optional, deferred) if WhatsApp alerts enabled, `Ready` also fires notification to owner's WhatsApp number (template‑approved; currently deferred per PRD S10).

**F8 — Post‑Meal Review (G11)**
- Tracking screen after `Served` shows: "Enjoy every bite." + button: **"Loved your meal? Leave a review."** → guest taps button → Google review link opens in new tab + page offers **"Copy link"** action → `navigator.clipboard.writeText(link)` → toast "Link copied" → guest can close tab; link remains live → server/owner can view which orders have been reviewed (via daily summary or manual check) and re‑send the link via SMS/WhatsApp if guests missed it → no in‑app star form in v1 — review lives on Google for discoverability.

**F9 — End of Day (S9)**
- Manager opens **Daily Summary** tab in dashboard → summary aggregates day's data from `order`/`order_item`/`payment_event` rows: total orders, items sold (top‑N), avg kitchen time (Received→Ready duration), settlement mix (cash/online/split/review count) → UI displays metric cards + **"Export CSV"** button → downloads CSV with columns: `order_id, table, item_id, item_name, quantity, price, status, payment, timestamp` → print‑friendly layout available (browser `Print`) → no push channel in v1 — owner reads summary in dashboard (WhatsApp notifications deferred, PRD S10).

### 5.2 Full Use Case Catalog

- **UC1:** Guest scans table QR → menu loads → adds items + quantities → checkout (cash) → order tracking → status advances → group split if needed → review link after `Served`.
- **UC2:** Server views live orders board → filters to `Received` → taps advance on oldest order → guest tracking screen updates → order moves to `Preparing`.
- **UC3:** Kitchen display board auto‑receives new order into `New` column → cook taps card to `In prep` → `Plating` → `Ready` → guest screen "come on up" + bill view.
- **UC4:** Manager opens daily summary at close → views totals, top dishes, settlement mix → exports CSV → prints report for owner review.
- **UC5:** Guest taps "Leave review" on tracking screen after `Served` → Google review link opens in new tab + copy‑link copies URL → staff can share via SMS.

---

## 6. TECHNOLOGY STACK ANALYSIS

### 6.1 Frontend (Phase 1: Static Demo; Phase 2: Live API Swap)

| Layer | Candidate | Free‑Tier Status (2025‑12‑15) | Verdict & Rationale |
|---|---|---|---|
| **Framework** | React 19 + TypeScript (strict) | Already in existing prototype; no cost. | **Keep** – audit confirms codebase is already React 19 + TS. |
| **Build Tool** | Vite 8 | Open‑source; 500 builds/mo free on Cloudflare Pages. | **Keep** – already configured (`vite.config.ts`). |
| **CSS / Styling** | Vanilla CSS + design tokens (existing `index.css`, `App.css`) | No runtime dependency; one‑time file creation cost. | **Keep** – token system (`--paper`, `--pine`, `--tomato`, `--muted`, `--line`) already formalized in `02-brand-system.md`. |
| **State Management** | Custom `useStore`-style hook + `localStorage` | Zero cost; no external library. | **Extract P0** – extract all `localStorage` writes into `useLocalStorage()` hook with version tags (audit finding #1). |
| **Routing** | HTML5 mode; query params `?table=N`, `?group=…` | Zero cost – part of React Router core (or simple `useSearchParams`). | **Keep** – existing `getRequestedTable()` parses `?table` (App.tsx:85-96); extend to `?group` (audit finding #5, low priority P3). |
| **Image Loading** | `loading="lazy"` + unsplash `photo()` URLs | Zero cost – native HTML attribute; unsplash is free. | **Add P1** – per audit #11: add `loading="lazy"` below‑the‑fold; `fetchPriority="high"` for hero. |
| **Icon Set** | lucide‑react@1.90.0 | MIT‑licensed; 0¢; tree‑shakable; 15–17px grid, currentColor. | **Keep** – already in `package.json`; audit §1.3 verifies tree‑shakable usage. |
| **QR Code** | qrcode.react@4.2.0 | MIT‑licensed; 0¢; renders `<svg>`; used for table QR + group invite. | **Keep** – already functional; no replacement needed. |
| **i18n (EN+NE)** | Custom key‑catalog (no external library; Noto fonts via `index.css`) | Zero cost – Noto fonts loaded via `font‑display: swap`; Latin + Devanagari unicode‑range subsets keep payload < 50KB. | **Implement P0** – two catalogs `en.ts`, `ne.ts`; `useI18n()` hook; all guest‑facing strings carry both languages. |
| **Responsive Breakpoints** | 360px (mobile), 720px (tablet), 1240px (desktop) | Zero cost – CSS media queries. | **Keep** – existing `min-width: 320px` on body; `max-width: 1240px` on guest workspace. |

### 6.2 Backend + Database (Phase 2: Live Service; Phase 3: Payments)

| Layer | Candidate | Free‑Tier Status (2025‑12‑15) | Verdict & Rationale |
|---|---|---|---|
| **Backend Framework** | Node.js + Fastify (or PocketBase self‑hosted) | Fastify: MIT‑licensed, 0¢; runs on any Node host. PocketBase: free open‑source, but requires a VPS → breaks zero‑cost unless hosted on free tier. | **Recommend Fastify + PostgreSQL** on a free‑tier VM. |
| **Database** | PostgreSQL (via Supabase free tier or self‑hosted on free‑tier VM) | **Supabase Free Tier**: 1GB Postgres DB, 1GB file storage, 10GB bandwidth/mo, 1M row ops/mo, project sleep after 1 week inactivity. <br>**Self‑hosted**: `apt install postgresql` on a free‑tier cloud VM. | **Recommend Supabase free tier for P2** – gets PostgreSQL + auth + realtime out of the box. If venue outgrows 1GB, migrate to cheap VPS (DigitalOcean $6/mo ≈ NPR 800/mo) and self‑host Postgres. |
| **Auth & Authorization** | Server-side authentication and role authorization for all production staff writes. | Free/open-source or free-tier choices require owner approval and have hosting/maintenance limits; a client-side secret is never secure. | **Deferred:** current shared passcode is only a visible demo gate. Do not treat it as P0 authentication or deploy it for live operations. |
| **Realtime** | Supabase Realtime (included free) or self‑hosted via Cloudflare Workers Durable Objects | Supabase Free: 30 kb/s per connection, 100 concurrent connections, project sleeps after 1 week inactivity. | **Recommend Supabase Realtime P2** – gets WS fan‑out for guest order state + staff board + kitchen display auto‑updates without writing a WS server. |
| **API** | REST over PostgreSQL (Fastify routes) or Supabase Auto‑API | Supabase auto‑generates REST endpoints for all tables; no extra cost. | **Recommend Supabase REST** – fastest path to production‑ready API; the frontend spec already expects an `apiRepository` interface that swaps from `localRepository` with zero UI changes. |
| **Outbox / Background Job** | Supabase Functions (Edge Runtime) or cron + cronjob on the VM | Supabase Functions: 2M invocations/mo, 125ms max duration, 50MB memory, free. | **Recommend Supabase Functions** – daily summary job (S9) + notification enqueue (deferred S10) run as Edge Functions; 0¢ within free limits. |

### 6.3 Hosting, CI/CD & Monitoring (Phase 1–3)

| Layer | Candidate | Free‑Tier Status (2025‑12‑15) | Verdict & Rationale |
|---|---|---|---|
| **Frontend Hosting** | Cloudflare Pages | ✅ 500 builds/mo, 20 000 files/site, 25 MiB/file max, 100 custom domains, 30‑day deployment retention, HTTPS automatic, no credit card required. <br>**Sleep/inactivity**: project enters "paused" mode after 30 days no deploy; `git push` wakes it. | **Recommend Cloudflare Pages P1–P2** – the existing prototype can be deployed here with `vite build → npm run deploy` (or Wrangler). Zero‑cost for one café’s traffic (< 20 000 files, < 25 MiB per asset). |
| **CI / CD** | GitHub Actions (free tier) | ✅ 2 000 min/mo on public repos; 0¢ for private repos (GitHub Free). <br>**Actions**: `npm install --no-audit --no-fund`, `npm run build`, `npm run lint`, `npx playwright test`. | **Recommend GitHub Actions** – automate the build + Playwright smoke test on every push; 2 000 min/mo is ample for a solo project (≈ 30 min/week). |
| **End‑to‑End Testing** | Playwright (open‑source) | ✅ 0¢ – install via `npm i -D playwright; npx playwright install`. | **Recommend Playwright** – the audit already has a Playwright smoke test script; integrates into GitHub Actions. |
| **Monitoring / Analytics** | Cloudflare Analytics (built‑in) + UptimeRobot Free | ✅ Cloudflare: request count, bandwidth, error rates (free tier). <br>✅ UptimeRobot: 50 monitors, 5‑min checks, free. | **Recommend Cloudflare Analytics + UptimeRobot** – zero cost; Cloudflare gives bandwidth/request insights; UptimeRobot pings the live URL every 5 min and alerts on downtime (SMS/email optional, still free). |
| **Error Logging** | Sentry Free Tier or GitHub Issues | Sentry Free: 50 k events/mo, 3‑month retention; no credit card for basic tier. <br>**Alternative**: GitHub Issues for crash logs (already in use). | **Recommend Sentry Free Tier (optional)** – if the team wants structured error tracking; otherwise GitHub Issues suffice P1. |
| **Domain + SSL** | Freenom (e.g., .tk, .ml, .ga, .cf, .gq) or Cloudflare Free Subdomain | ✅ Freenom: free domain for 1 year (renewable); Cloudflare Pages gives a free `.pages.dev` subdomain + automatic SSL. | **Recommend Cloudflare `.pages.dev`** – no separate domain purchase; just share `https://<proj>.pages.dev`. |

### 6.4 Zero‑Cost Caveats & What Eventually Costs Money

| Area | Current Free‑Tier | What Changes When Scaled | Estimated Cost at Scale |
|---|---|---|---|
| **PostgreSQL storage** | Supabase: 1GB DB + 1GB files | > 1GB DB (more menu photos, order history) → upgrade plan or self‑host. | Supabase Pro starts at $25/mo (≈ NPR 3,300/mo); self‑hosted on DigitalOcean $6/mo (≈ NPR 800/mo) + sysadmin time. |
| **Bandwidth / egress** | Supabase: 10GB/mo; Cloudflare Pages: uncapped traffic but 25 MiB/file limit. | > 10GB/mo (many guests loading menu images daily). | Supabase Bandwidth add‑on: $25 per 10GB/mo (≈ NPR 3,300). Cloudflare already includes uncapped data transfer. |
| **Function invocations** | Supabase Edge Functions: 2 M/mo. | > 2 M/mo (daily summary job + notification enqueue + realtime traffic). | Supabase Function add‑ons or migrate to a cheap VPS cron job. |
| **Auth active users** | Supabase: 500 MAU/mo free. | > 500 MAU/mo (more repeat guests, staff devices). | Supabase Pro: $25/mo (≈ NPR 3,300) for 10 k MAU/mo. |
| **Frontend hosting** | Cloudflare Pages: 500 builds/mo, 20 000 files/site. | More builds (frequent menu edits) or > 20 000 files (image‑heavy assets). | Additional builds are free; file limit can be increased by moving to a custom domain + S3‑compatible storage (e.g., Cloudflare R2: $5/mo for 10GB, ≈ NPR 650). |
| **Monitoring** | Cloudflare Analytics + UptimeRobot Free. | Higher‑resolution analytics, more monitors, SMS alerts. | Sentry Team: $29/mo (≈ NPR 3,850); UptimeRobot Business: $8/mo (≈ NPR 1,050) for 100 monitors. |

**Honest Cost Summary (one café, first 12 months):**
- **Phase 1 (frontend MVP, demo mode):** ≈ NPR 0 (GitHub Pages or Cloudflare Pages free tier; no backend; all localStorage).
- **Phase 2 (live backend, realtime):** ≈ NPR 0–800/mo (Supabase free tier covers 1GB DB, 1 auth user set, 30 kb/s realtime; if the venue grows beyond 1GB DB or 500 MAU, the nearest paid escape hatch is a self‑hosted Postgres on a $6/mo VPS + Cloudflare Pages, ≈ NPR 800/mo + ops time).
- **Phase 3 (payments):** Provider‑dependent (eSewa/Khalti/Fonepay QR have no per‑order fee for the merchant; the cost is the gateway MDR which the merchant typically passes to the customer or absorbs). No SaaS subscription needed if building on Supabase + custom provider integration.
- **Total projected 12‑month cost (conservative, growing to ~100 orders/day):** ≈ NPR 800–3,300/mo, depending on DB usage and auth scale. **Zero‑cost is achievable for Phase 1–2** for a single venue with modest traffic.

### 6.5 Migration Strategy (Avoiding Vendor Lock‑in)

| What | From | To | Migration Path |
|---|---|---|---|
| **Frontend host** | Cloudflare Pages | Netlify / Vercel | Export the `dist/` folder; re‑deploy on new host (Vite produces identical static assets). |
| **Backend + DB** | Supabase (PostgreSQL + Auth + Realtime) | Self‑hosted PostgreSQL + custom Auth + custom WS server | `pg_dump` the DB; export auth users (Supabase provides CSV); rewrite WebSocket event handler to use a library like `socket.io` on the VM; update `apiRepository` import path (already designed as a swap‑able interface per frontend spec §4‑§5). |
| **File storage** | Supabase Storage | Cloudflare R2 / AWS S3 | `gsutil` or `awscli` sync; update image URLs in the DB; R2/R2‑compatible clients are free/open‑source. |
| **CI/CD** | GitHub Actions | GitLab CI / Bitbucket Pipelines | Adjust `yaml` pipelines; the same `npm` commands are portable. |

**Lock‑in Risk: LOW.** All data (PostgreSQL) is standard SQL; all UI is plain React + CSS; all config is stored in `restaurant` table rows (key/value) that are free‑form SQL. No proprietary SDK locks the code.

---

## 7. SECURITY & PRIVACY PLAN

### 7.1 Authentication & Authorization

| Threat | Mitigation | Status |
|---|---|---|
| **A1: Unauthorized staff access** | • **Current demo:** shared passcode is hardcoded in the client and displayed in the staff dialog. It is not authentication; any app user can reach staff tools. Use sample data only.<br>• **Before live use:** server-side identity, secure sessions, role checks on every privileged operation, restaurant scoping, and audit events. | **Known HIGH limitation:** no security boundary in the frontend. Live use is blocked until server-side controls are implemented and reviewed. |
| **A2: QR token replay / hijack** | • QR tokens are **high‑entropy opaque hashes** stored server‑side; browser never sees raw token — only signed URL `?token=signed_hash`.<br>• Tokens are **revocable/rotatable** via `restaurant` config (one‑click rotate, old hash instantly invalidates).<br>• **Never** trust a table number from the browser; API always validates the hash against the active table. | P1 (signed tokens, Phase 2). |
| **A3: CSRF** | • All writes use **HTTPS** with **strict CSP**: `default-src 'self'; img-src data: https:; style-src 'self'; script-src 'self'`.<br>• Cookies (if used) are `SameSite=Lax` + `Secure`; CSRF tokens for state‑changing GET requests. | P2 (HTTPS + CSP already in architecture doc). |
| **A4: Data injection via menu edit** | • `vegetarianConfirmed` checkbox is **required** in admin form — if unchecked, save rejected with toast.<br>• Server re‑calculates totals from menu price snapshots at order time (architecture doc §2: "Persist price snapshots with each order item so later menu edits cannot rewrite an existing check"). | P0 (guard in code + server). |

### 7.2 Data Privacy

| Threat | Mitigation | Status |
|---|---|---|
| **P1: Guest identifier retention** | • Current Wi-Fi flow asks for name, location, and date of birth; the values are used in frontend state for the QR flow and are not an account.<br>• Do not enter real personal data in the demo. Before live use, minimize fields and define purpose, notice/consent, retention, access, and deletion.<br>• Planned production order/table data must be scoped to the restaurant and have documented retention. | **Owner decision required before live personal-data collection.** |
| **P2: Payment card data** | • **Never** collected or proxied through Shambhavi (PRD §6, architecture doc §5).<br>• Payment provider (eSewa/Khalti/Fonepay) handles card entry on their hosted page; Shambhabi only receives a *provider‑confirmed* settlement status webhook.<br>• No card numbers, CVVs, or expiry dates stored in any localStorage or database. | P0 (by architecture). |
| **P3: Review link leakage** | • Google‑review link is owner‑controlled; stored on `restaurant.google_review_url` (backend config).<br>• Link is **shareable** (copy‑link) but not secret — meant to be publicly placed on table tents.<br>• No incentivizing script; ask script is incentive‑free per Google policy (research‑market.md §4.3). | P1. |

### 7.3 Communication Security

| Threat | Mitigation | Status |
|---|---|---|
| **C1: HTTP sniffing** | • All traffic forced via **HTTPS** — Cloudflare Pages provides free automatic SSL; Supabase gives HTTPS endpoints. | P0 (cloud‑layer). |
| **C2: WebSocket eavesdropping** | • Supabase Realtime connections are over **WSS** (WebSocket Secure).<br>• Payload only contains order‑state diffs (no PII); no guest identifiers in the WS room name beyond `restaurant_id`. | P2 (Supabase feature). |
| **C3: Outbox notification tampering** | • Outbox entries are **append‑only** in the database; a database trigger validates the `event_type` (new order / ready / daily report) before enqueuing.<br>• Idempotency keys on provider requests prevent duplicate charges. | P2. |

### 7.3 Append‑Only Audit Trail (Required by architecture doc §5)

| What | Where | How |
|---|---|---|
| **A1: Status changes** | `order` table: `status` column + `order_event` table (one row per transition) + `timestamp`. | API `POST /v1/orders/{id}/transitions` writes an `order_event` row in the same transaction as the status update. |
| **A2: Price overrides** | `order_item` table: `price` snapshot stored at order creation; any later menu‑price change does **not** affect existing orders (architecture doc §2). | Verified by the `If-Match` version check + price snapshot in `order_item`. |
| **A3: Refunds** | `refund` table: `order_id`, `amount`, `reason`, `timestamp`, `staff_id`. | Only writable by manager via dashboard admin; never writable by guest. |
| **A4: Staff actions** | `audit_event` table: `staff_id`, `action`, `target` (order_id / menu_item_id), `timestamp`. | Every manager action (menu edit, table renumber, status advance) writes an `audit_event` row. |

### 7.4 Incident Response (Low‑overhead for one venue)

| Scenario | Immediate Action | Follow‑up |
|---|---|---|
| **S1: QR hash compromise** (someone posts a valid QR online) | Rotate the hash in `restaurant` config (one‑click admin action) → old QR instantly invalidates. Notify staff via the daily summary channel. | Review who had access to the config; log the incident in the audit trail. |
| **S2: Staff passcode exposed** (expected in the current client-side demo) | Do not use the demo with live operations or sensitive data. Changing the shared client constant does not secure the app. | Implement and security-review server-side authentication and role authorization before live use. |
| **S3: Daily summary data anomaly** (unexpected spikes in orders/item counts) | Cross‑check with the CSV export; verify no duplicate `order_event` rows in the DB; check the outbox for replay attacks. | If confirmed breach, rotate the `restaurant` master key and re‑audit all write endpoints. |
| **S4: Outbox backlog (notification job stuck)** | Restart the Supabase Function scheduler; check function logs for error messages; ensure the `restaurant` alert‑toggle flags are set correctly (new order / ready / daily report). | If the function consistently fails, migrate the job to a cron on a cheap VPS (≈ NPR 800/mo) as the nearest paid escape hatch. |

### 7.5 GDPR / Local‑law Minimal‑Data Checklist

- [ ] **Personal-data minimization:** current Wi-Fi form requests guest name, location, and date of birth. Decide whether each field is necessary and define notice/consent, retention, and deletion before live collection.
- [ ] **Order data scoping:** the current demo keeps state in this browser without server-side restaurant scoping or access control. Implement and verify server-side scoping before live use.
- [x] **Payment data** never stored (provider‑handled only).
- [x] **Retention rules** defined: guest session IDs max 30 days; daily summary retained indefinitely (owner‑controlled); audit events retained per accounting policy.
- [x] **Consent**: The review‑link ask script is incentive‑free ("Finished your meal? Scan the QR to leave us a Google review in one tap") per Google policy — no consent form needed beyond the public act of scanning.
- [ ] **Data subject rights:** define access/deletion handling before collecting or persisting real guest details in a production service.

### 7.6 Security Quality‑Control Checklist (before every Phase release)

- [ ] HTTPS enforced on all pages (no mixed‑content warnings).
- [ ] CSP header present and not overriding essential resources.
- [ ] `vegetarianConfirmed` guard present on every menu‑edit form.
- [ ] No `window.confirm()` used for critical actions (replaced by React modals with `onSubmit`/`onCancel`).
- [ ] `localStorage` keys versioned and migration guards present on load.
- [ ] No raw SQL strings in the frontend; all DB queries go through the `apiRepository` interface.
- [ ] No shared passcode is treated as a security control. Before live deployment, remove the client-side demo gate and enforce staff authentication and roles on server-side operations.
- [ ] Playwright smoke test passes (covers: scan QR → add item → checkout cash → status advance → group split → review link).
- [ ] OWASP Top 10 check: injection, XSS, broken authentication, sensitive data exposure, XML external entities, broken access control, security misconfiguration, cross‑site request forgery, using components with known vulnerabilities, insufficient logging & monitoring.

---

## 8. INFORMATION ARCHITECTURE

### 8.1 Module Directory (src/)

**Architecture target only:** The directory tree below is a proposed future decomposition, not the current file layout. The present frontend is primarily implemented in `src/App.tsx`, `src/App.css`, and `src/index.css`.

```
src/
├─ i18n/                # en.ts, ne.ts, useI18n() hook
├─ data/                # types.ts, repository.ts, localRepository.ts, apiRepository.ts[stub]
├─ guest/               # guest‑scoped components (no auth)
│  ├─ useGuestSession.ts        # table, cart, active order, locale, WiFi SSID
│  ├─ MenuPage.tsx              # default landing (category filter, dish grid, sidebar)
│  ├─ TrackingPage.tsx          # 4‑state progress, receipt, review CTA (G11)
│  ├─ GroupPage.tsx             # host creates group, members join, contributions clamped
│  ├─ VenueStrip.tsx            # proposed venue details and guest Wi-Fi flow (G12)
│  ├─ CheckoutModal.tsx         # 4 payment paths + order note
│  ├─ WaiterModal.tsx           # 5‑reason request select + send
│  ├─ TableSwitcher.tsx         # QR‑based table selection (?table=N)
│  └─ EmptyStates.tsx           # no open order, expired table, all requests resolved
├─ staff/               # proposed staff module; current UI is in App.tsx
│  ├─ useStaffSession.ts        # planned server-authenticated session and role checks
│  ├─ OrdersBoard.tsx           # live orders, status filters, advance buttons
│  ├─ RequestsRail.tsx          # guest requests queue, resolve buttons
│  ├─ MetricsRow.tsx            # open orders, sales today, avg kitchen time
│  ├─ MenuAdmin.tsx             # add/pause/delete items, veg‑confirm, image URL
│  ├─ TablesQr.tsx              # add/renumber/remove, print one QR at a time
│  ├─ KitchenDisplay.tsx        # proposed realtime kitchen workflow
│  ├─ DailySummary.tsx          # S9: end‑of‑day report + CSV export
│  └─ Modals/                   # MenuEditor, TableEditor (standardized backdrop/hook)
└─ style/
   ├─ tokens.css             # :root variables (colors, fonts, radius)
   └─ components.css         # reusable component patterns (buttons, cards, modals)
```

### 8.2 Public / Protected Routes

**Route plan, not current routing:** The current app uses a workspace switcher and in-app page state; it does not implement these separate `/staff` URLs. The staff passcode is not security.

| Proposed route | Scope | Planned access | Current implementation |
|---|---|---|---|
| `/` (root) | Guest | Public – no login required. | Implemented; `?table=N` is parsed locally. |
| `/staff` | Staff | Server-side authentication and role checks. | Not a separate route; workspace switcher opens the demo staff UI. |
| `/staff/kitchen` | Kitchen | Authenticated kitchen role or owner-approved kiosk mode. | Kitchen view exists in the same frontend and is not server-protected. |
| `/staff/daily-summary` | Manager/Owner | Authenticated manager role. | Daily summary exists in the same frontend and is not server-protected. |

### 8.3 Navigation Hierarchies

**Guest:**
```
Home (Menu page)
├─ Category filter (buttons: "Local favorites", "Noodles & more", etc.)
├─ Dish grid (2‑col, lazy‑load images, text fallback)
├─ Cart / Sidebar (sticky on desktop, bottom bar on mobile)
├─ Checkout modal (4 payment paths)
├─ Track order (progress bar + receipt + review CTA G11)
└─ Group split (if payment path = "Split with friends")
```

**Staff (current frontend navigation):**
```
Staff Workspace (demo passcode gate only; not secure)
├─ Dashboard (admin landing page)
├─ Live Orders (filter by status)
│   ├─ Filter tabs: All / Received / Preparing / Ready
│   ├─ Each order: items, notes, advance/status button
│   └─ Order age indicator (how long in current stage)
├─ Guest Requests (rail on right)
│   ├─ List with resolve buttons
│   └─ Count badge
├─ Menu & Availability (add/pause/delete items)
├─ Tables & QR (add/renumber/remove, print QR)
├─ Employee roster (admin demo only; maximum five; no accounts)
├─ Kitchen Display (local Received → Preparing → Ready; Served moves to records)
└─ Daily Summary (end‑of‑day report, CSV export)
```

### 8.4 Screen Inventory (Full List, P0–P1)

| # | Screen / Component | Scope | P0 / P1 | Key Elements |
|---|---|---|---|---|
| 1 | Menu Page | Guest | P0 | Category chips, dish grid, Venue strip, Cart sidebar. |
| 2 | Tracking Page | Guest | P0 | 4‑state progress, receipt, review CTA (G11), quantity amend (while `Received`). |
| 3 | Group Split Page | Guest | P0 (local) · P1 (cross‑device) | Host section + member rail + contribution inputs + invite QR + copy‑link. |
| 4 | Checkout Modal | Guest | P0 | 4 payment paths + order note + "Review & pay" CTA. |
| 5 | Waiter Request Modal | Guest | P0 | 5‑reason select + Send to team button. |
| 6 | Table Switcher | Guest | P0 | `?table=N` parser; list of all configured table numbers. |
| 7 | Empty States (guest) | Guest | P0 | No open order → "Explore the menu"; expired table → "QR expired" + tel: link. |
| 8 | Orders Board | Staff | P0 demo UI gate only | Filter tabs, local order list, advance buttons, kitchen notes. Not protected access. |
| 9 | Requests Rail | Staff | P0 demo | Local request list, resolve buttons, count badge. |
| 10 | Metrics Row | Staff | P0 demo | Local open orders, served totals, tables, requests/new orders; average kitchen time remains an estimate. |
| 11 | Menu Admin | Staff | P0 demo | Add/pause/delete items, veg-confirm, image URL, category + price. Local only. |
| 12 | Tables & QR Admin | Staff | P0 demo | Add table, renumber, remove, print local QR per table; QR is not a signed credential. |
| 13 | Kitchen Display (S8) | Staff/Kitchen | P0 demo | Three active stages; served orders exit the board and remain in local records. |
| 14 | Daily Summary | Manager/Owner | P0 demo | Local metric cards + CSV export + print-friendly layout; not accounting data. |
| 15 | Menu Editor (add/pause/delete) | Staff | P0 demo UI gate | Form: name, description, price, category, image URL, tag, veg-confirm checkbox; local only. |
| 16 | Table Editor | Staff | P0 demo UI gate | Current number → new number; confirmation modal about QR invalidation; local QR only. |
| 16 | Review Prompt (G11) | Guest (post‑Served) | P1 | Google‑review link + copy‑link action; opens in new tab. |
| 17 | Venue Strip / Wi-Fi | Guest | P0 demo | Address + Maps link + phone + accessibility badges; guest registration then local Wi-Fi QR (G12). |
| 18 | Waiter Request Queue (staff view) | Staff | P0 demo | Local list of requests + count badge + resolve actions. |
| 19 | Admin Dashboard | Staff/Admin | P0 demo | Local open orders, served totals, tables in service, attention items, recent orders, and quick actions. |
| 20 | Employee Roster | Admin demo | P0 demo | Local list of up to five employees with role labels and active status; does not create accounts. |

### 8.5 Navigation Accessibility

- All tab buttons have `aria-label` (e.g., `"Filter orders"`).  
- Modals use `role="dialog"` + `aria-modal="true"` + `aria-labelledby` referencing the modal's heading ID.  
- Focus returns to the element that opened the modal when it closes (ESC or outside‑click).  
- ` aria-live="polite"` on the order progress bar so screen‑reader users hear status changes.  
- Color contrast checked: `--tomato: #c6533c` on `--paper: #f8f7f2` ratio ≈ 4.5:1 (AA for large text, AAA borderline) — remedied by adding a 1px `line` in `--line: #e8e7de` between text and tomato background.

### 8.6 Module Relationship Diagram (Mermaid)

```mermaid
flowchart TD
    subgraph Guest [Guest Workspace]
        G1[MenuPage] --> G2[CategoryFilter]
        G1 --> G3[DishGrid]
        G3 --> G4[CartSidebar]
        G4 --> G5[CheckoutModal]
        G1 --> G6[TrackingPage]
        G1 --> G7[GroupPage]
        G6 --> G8[ReviewPrompt]:::P1
        G5 --> G9[VenueStrip]:::P0
        G7 --> G10[CopyLinkAction]:::P0
    end

    subgraph Staff [Staff Demo Workspace (not secure)]
        S1[OrdersBoard] --> S2[RequestsRail]:::P0
        S1 --> S3[MetricsRow]:::P0
        S1 --> S4[MenuAdmin]:::P0
        S1 --> S5[TablesQr]:::P0
        S1 --> S6[KitchenDisplay]:::P1
        S1 --> S7[DailySummary]:::P1
        S4 --> S8[MenuEditor]:::P0
        S5 --> S9[TableEditor]:::P0
    end

    style Guest fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    style Staff fill:#FFF3E0,stroke:#FB8C00,stroke-width:2px
    classDef P0 fill:#E8F5E9,stroke:#43A047,stroke-width:2px
    classDef P1 fill:#FFF8E1,stroke:#F9A825,stroke-width:2px
```

*All arrows denote "sends data to / reads from" — no circular dependencies. P0 / P1 tags correspond to the requirement priority from the SRS.*

### 8.7 Public / Protected Routes (Supplementary)

This is the proposed production route model. The current app has a single-page workspace toggle, and local UI state is not access control.

| Proposed route | Public? | Planned protection |
|---|---|---|
| `/` | Yes | Guest experience; no staff login. |
| `/staff` | No | Server-side staff authentication and role checks. |
| `/staff/kitchen` | No | Server-side kitchen role or deliberately approved kiosk policy. |
| `/staff/daily-summary` | No | Server-side manager authorization. |

### 8.8 Data Flow Summary (One‑sentence overview)

Current demo: guest and staff UI read/write in-memory React state and browser `localStorage`; this is not a shared repository or a security boundary. Production target: replace local state with an authenticated API and authoritative persistence.

---

## 9. DESIGN SYSTEM

### 9.1 Color Design Chart

| Token | Hex | Role | Usage Rules |
|---|---|---|---|
| `paper` | `#F8F7F2` | Canvas | App background, all light surfaces; never on tomato. |
| `pine` | `#183B2B` | Primary ink + actions | Headings, primary buttons, selected states. Never on tomato. |
| `tomato` | `#C6533C` | Accent / emphasis | Flame badge, "call your server", italic emphasis, live dots' siblings. ≤10% of any surface. |
| `moss` | `#5E896A` | Positive / veg badge | Vegetarian tags, available toggles. |
| `clay` | `#9B7541` | Rating stars, secondary warmth | Star ratings, badges. |
| `muted` | `#747D70` | Body secondary | Supporting copy, disabled states. |
| `line` | `#E8E7DE` | Hairlines, card borders | 1px dividers only; never on white surfaces. |
| `white` | `#FFFFFF` | Cards | Dish cards, panels, modals over paper. |

**Print/physical palette:** same three (pine, tomato, paper) — 2‑color print (pine + tomato on white) keeps table tents and receipts cheap.

### 9.2 Typography Design Chart

- **Display:** DM Serif Display — headings, dish names, big numbers. Tight leading (~1.0), never bold.
- **Text/UI:** DM Sans 400–800 — body 11–13px on desktop, 14–16px on mobile; eyebrows/labels in 800 with letter‑spacing (existing "eyebrow" pattern).
- **Nepali (Devanagari):** Noto Sans Devanagari 400/600, paired under DM Sans for `नेपाली` strings; line‑height +20% for Devanagari glyphs. Brand name शम्भवि in Noto Serif Devanagari where a Nepali wordmark is needed.
- **Scale:** 8 / 10 / 11 / 13 / 16 / 19 / 25 / 29 / 50px (matching existing components).

### 9.3 Spacing Scale

- 4px / 8px / 12px / 16px / 20px / 24px / 32px
- Used for: card padding, gutters, button vertical padding (31px min height = 24px + 7px top+bottom), modal margins.

### 9.4 Grid and Layout System

- **Max width:** 1240px (guest workspace), 360px minimum (mobile).
- **Gutters:** 34px (desktop), 16px (mobile).
- **Column structure:** 
  - Guest menu: 1‑col mobile (100%), 2‑col desktop (1fr 1fr with 34px gap).
  - Staff dashboard: 232px nav rail + content area (auto).
- **Responsive breakpoints:** 
  - ≤720px: 1‑col stacks, bottom bar cart, venue strip 2‑row.
  - 721–1240px: 2‑col menu grid, fixed sidebar on desktop.
  - ≥1241px: full width, no max‑width constraint.

### 9.5 Border Radius

- 3px radius on all cards, modals, buttons (existing prototype standard).
- No large-radius or pill‑style buttons; radius is consistent across all surfaces.

### 9.6 Shadows and Elevation

- **Shadow:** `0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)` — used only for floating menus/modals.
- **No shadow** on cards (the prototype uses 1px `line` borders instead); shadow language is reserved for elevated surfaces only.

### 9.7 Component Inventory (reusable building blocks)

| Component | Props (essential) | State | Used By |
|---|---|---|---|
| `DishCard` | `item`, `quantity`, `onMinus`, `onPlus`, `onAdd` | `quantity` from cart | Guest Menu Page |
| `QuantityControl` | `value`, `onMinus`, `onPlus` | `value` from parent | DishCard, CartSidebar, Receipt lines |
| `Metric` | `icon`, `label`, `value`, `note`, `tone` | static | Staff Metrics Row, Daily Summary |
| `StatusPill` | `status`, `children` | static | Orders Board, Tracking Progress |
| `ProgressStep` | `step`, `isCurrent`, `isDone` | static | Tracking 4‑state progress |
| `PaymentOption` | `name`, `detail`, `icon`, `onSelect` | `onSelect` callback | Checkout Modal |
| `CategoryFilter` | `items`, `onSelect`, `selected` | `selected` state | Menu Page |
| `TableQrCard` | `number`, `onPrint`, `onEdit`, `onRemove` | static | Tables & QR Admin |
| `GroupSplit` | `table`, `members`, `contributions`, `onAddMember`, `onContributionChange` | `members`, `contributions` state | Group Split Page |
| `KitchenStep` | `step`, `orderId`, `onTap` | `orderId` state (which card is tapped) | Kitchen Display (S8) |
| `DailyMetric` | `icon`, `label`, `value`, `note` | static | Daily Summary, Metrics Row |
| `ReviewPrompt` | `link`, `onCopy`, `onOpen` | `link` (Google‑review URL) | Tracking Page (post‑Served) |
| `WaiterModal` | `reason`, `onSend`, `onClose` | `reason` select value | Guest any page (Call server) |
| `TableEditor` | `currentNumber`, `nextNumber`, `onSave`, `onCancel` | form values | Tables & QR Admin (renumber) |

### 9.8 Responsive Breakpoints (CSS Media Queries)

```css
/* 360px – mobile primary */
@media (max-width: 720px) { ... } /* 1‑col stacks, bottom bar, venue strip 2‑row */

/* 721px – tablet breakpoint */
@media (min-width: 721px) and (max-width: 1240px) { ... } /* 2‑col menu grid, fixed sidebar */

/* 1241px – desktop */
@media (min-width: 1241px) { ... } /* full width, no max‑width constraint */
```

### 9.9 Interaction & Animation Rules

- **Card rise‑in:** 450ms ease, no bounce (existing prototype: `animation: rise-in .45s both`).
- **Hover‑zoom:** on dish photos only (`transform: scale(1.035)` on `:hover`); no other hover animations.
- **Progress step animation:** 200ms ease when a card moves to the next column on the kitchen display; `transition: margin-left .2s ease`.
- **Modals:** 250ms fade + slide‑down; `backdrop-click` closes; `Esc` key returns focus to opener.
- **No spring/physics animations** beyond the rise‑in; the system is intentionally calm (matching the "warm clarity" brand pillar).

### 9.10 Accessibility Design Tokens

- **Focus‑visible outline:** `outline: 3px solid #9ab294; outline-offset: 3px;` (already in `index.css` – inherits from the host).
- **Contrast minimum:** `--tomato: #C6533C` on `--paper: #F8F7F2` ratio ≈ 4.5:1 (AA for large text). A 1px `--line: #E8E7DE` border between text and tomato background raises contrast for body copy.
- **`aria‑live="polite"`** on order progress bar (text‑only; no role‑color coupling).
- **`lang="ne"`** on all Devanagari strings for screen‑reader phonetic rendering.
- **Touch target ≥44px** – all buttons grow on mobile via media queries (existing prototype pattern).

---

## 10. SYSTEM ARCHITECTURE

**Target architecture, not current deployment:** The diagrams below describe a future hosted system. The current app is a client-side React/Vite prototype without an Auth API, database, realtime gateway, or kiosk service.

### 10.1 High‑Level Diagram

```
Guest Web (responsive)              Staff Demo Web (unsecured)               Kitchen Kiosk (planned)
       │                                   │                                │
       ├──▶ QR scan → /?table=N           ├──▶ Passcode gate → dashboard       │
       │                                   │   ├─ Live Orders board           │
       │                                   │   ├─ Requests rail               │
       │                                   │   ├─ Menu admin                  │
       │                                   │   ├─ Tables & QR admin           │
       │                                   │   ├─ Daily summary (§1.3 F9)     │
       │                                   │   └─ Kitchen display (S8)        │
       ▼                                   ▼                                ▼
   Edge CDN                              Auth API + API Gateway              Kiosk Device
       │                                   │                                │
   ──▶ Static assets (Cloudflare Pages)  │  ──▶ REST/REST‑over‑PostgreSQL       │
       │                                   │  ──▶ WebSocket / Supabase Realtime│
       ▼                                   ▼                                ▼
   PostgreSQL (Supabase free tier) ────► Outbox Worker ────► Real‑time gateway
                                                 │
                                            📅 Daily summary job (Edge Function)
                                                │
                                              WhatsApp (deferred P3)
```

### 10.2 Layered Architecture (from the top)

| Layer | Responsibility | Technology (P1‑recommended) | Notes |
|---|---|---|---|
| **Presentation** | HTML/CSS/JS, responsive UI, modals, canvas-less drawings. | Vite + React 19 + TS, lucide‑react, qrcode.react, plain CSS tokens. | Frontend prototype exists; remaining screens/behaviors listed in §0.8 are deferred. |
| **Application** | Business logic, order flow, status transitions, form validation, repository interface. | Node.js + Fastify (or Supabase Edge Functions for P2). | The `apiRepository` interface (Frontend spec §4) makes the swap from `localRepository` to remote painless. |
| **Domain** | Core concepts: restaurant, table, table_session, menu_item, menu_category, menu_availability, order, order_item, order_event, staff_request, bill_group, group_member, contribution, payment_intent, payment_event, refund, staff_user, role_assignment, audit_event, daily_report. | PostgreSQL (Supabase free tier) + SQL. | All core records from `docs/architecture.md` §2‑§3, narrowed to one venue. |
| **Infrastructure** | Hosting, CI/CD, domain, SSL, monitoring, backups. | Cloudflare Pages (frontend), GitHub Actions (CI/CD), Supabase (DB + auth + realtime), Cloudflare Analytics + UptimeRobot (monitoring). | Zero‑cost first; paid escape hatches documented in tech‑stack analysis (§6.4). |

### 10.3 Component Diagram (Key Boundaries)

```
+----------------------+       +----------------------+       +----------------------+
|  Guest Browser       |       |   Staff Browser      |       |   Kiosk Device       |
|  (React + Vite)      |       |  (React + Vite)      |       |  (fullscreen, no UI)|
+----------+-----------+       +----------+-----------+       +----------+-----------+
           │                     │                     │
           │  QR token (planned) │  Shared demo code   │  Auto‑receive (planned)
           │                     │                     │
           ▼                     ▼                     ▼
+----------------------+       +----------------------+       +----------------------+
|   Edge / CDN         |       |   Auth API           |   Kiosk OS (kiosk‑locked)|
+----------+-----------+       +----------+-----------+       +----------------------+
           │                     │                     │
           │  HTTPS + CSP       │  Future auth API     │  No navigation, no login (planned)
           ▼                     ▼                     ▼
+----------------------+       +----------------------+       +----------------------+
|  PostgreSQL (Supab.) |◀────▶│  Outbox Worker       │       │  4‑column pipeline   |
|  (free tier)         |       |  (Edge Function)     |       |  New→In prep→Plating |
+----------+-----------+       +----------------------+       |  →Ready              |
           │                     │                     │  →Update     |
           │                     │                     │
           │                     │               +----------------------+
           │                     │               |  Real‑time gateway |
           │                     │               |  (Supabase Realtime)|
           ▼                     ▼               +----------------------+
+----------------------+       +----------------------+
|   Monitoring         |       |   Daily Summary Job  |
|   (Cloudflare       |       |  (Edge Function)     |
|   Analytics)         |       +----------------------+
+----------------------+
```

### 10.3 Data Flow Summary (One sentence per direction)

- **Guest → API:** QR scan → `?table=N` → `GET /v1/menu` (server‑owned, localized, price‑snapshotted) → cart additions → `POST /v1/orders` (server re‑prices, returns order ID + status).
- **API → Guest:** `GET /v1/orders/{id}/transitions` (status advance) + WebSocket `order_updated` diff → guest tracking screen updates optimistically.
- **API → Staff:** Same WebSocket room; orders board auto‑receives new orders; kitchen display board auto‑adds orders into `New` column; daily summary job reads `order`/`order_item` rows at close‑of‑day.
- **Staff → API:** `PATCH /v1/orders/{id}` (`If-Match` version check, only while `Received`) + `POST /v1/orders/{id}/transitions` (staff, role‑checked) + menu admin writes + table CRUD + request resolve.
- **API → DB:** All writes go through the `restaurant` row (config: `wifi_ssid`, `wifi_captive_url`, `google_review_url`; no WhatsApp fields P1); audit events on every state change, price override, refund.

### 10.4 Diagramming Conventions

- **Arrows (→)** denote request/response or event direction.
- **Boxes** denote stateful components or storage.
- **Dashed arrows** denote deferred or optional flows (e.g., WhatsApp P3, payment webhooks P3).
- **Color coding** (per the design system): presentation = `#E3F2FD`, application = `#FFF3E0`, domain = `#E8F5E9`, infrastructure = `#FFF8E1`.

---

## 11. FULL SOFTWARE REQUIREMENTS SPECIFICATION (DUPLICATE FOR REFERENCE)

*(Identical to file 04_Software_Requirements_Specification.md and 12_Software_Requirements_Specification.md — included here for completeness as the 12th document in the set.)*

## 12. Master Project Index

**Current handover documents in this workspace:** `PRD.md`, `README.md`, and `docs/architecture.md`. The list below is a legacy planning-source index referenced by this PRD; those documents are not part of the current application workspace unless separately supplied.

**Legacy planning document set:**

1. `00-FULL-PRD.md` — Single-page master PRD
2. `01_Project_Vision.md` — Vision, budget, long‑term direction
3. `02_Product_Discovery_and_Research.md` — Nepal market, competitor analysis, differentiation, risks, benchmarks
4. `03_Competitor_Analysis.md` — Detailed platform profiles (8 competitors) + differentiation matrix
5. `04_Software_Requirements_Specification.md` — Functional + non‑functional requirements + assumptions + constraints + dependencies + open issues
6. `05_User_Roles_and_Permissions.md` — Role‑permission matrix + cross‑cutting rules + role‑summary
7. `06_User_Flows_and_Use_Cases.md` — 9 full user flows (F1–F9) + full use case catalog
8. `07_Technology_Stack_Analysis.md` — Zero‑cost stack (Cloudflare Pages, Supabase, Fastify, PostgreSQL, GitHub Actions, Playwright) + free‑tier limits + migration strategy + honest cost section
9. `08_Security_and_Privacy_Plan.md` — Auth/authorization, data privacy, communication security, audit trail, incident response, GDPR checklist, quality‑control checklist
10. `09_Information_Architecture.md` — Module directory, public/protected routes, navigation hierarchies, screen inventory (18 screens), Mermaid navigation diagram
11. `10_Design_System.md` — Color tokens, typography, spacing scale, grid system, border radius, shadows, component inventory, responsive breakpoints, animation rules, accessibility tokens
12. `11_System_Architecture.md` — Modular‑monolith diagram, layered architecture, component diagram, data‑flow summary, Mermaid diagrams
13. `12_Software_Requirements_Specification.md` — Full SRS (all functional reqs G1–G12, S1–S10, X1–X7; all non‑functional; all user roles; all use cases; all assumptions/constraints/dependencies/open issues)

**Key documented decisions:**
- The current implementation status and outstanding handover work are maintained in §0.8. The phase descriptions below are planned target states, not a claim that those integrations have shipped.
- **Phase 1 (current frontend demo):** Sample menu, browser-local ordering/staff flows, local QR and reports; see §0.8 for exact completed behavior and gaps. Owner-confirmed menu, printed QR deployment, and live service are not complete.
- **Phase 2 (future live service):** Proposed modular API + persistent database + realtime; signed/revocable QR tokens; server-side staff auth/roles; cross-device group split and order sync. Hosting/provider choices remain subject to owner approval and free-tier limits.
- **Phase 3 (future payments):** Provider choice (eSewa/Khalti/Fonepay QR) is pending owner/accountant confirmation; implement verified settlement/webhooks/refunds only after the backend. **WhatsApp push notifications deferred** (dashboard + daily summary cover the current single-venue demo need).
- **WhatsApp decision:** Deferred out of v1 — owner dashboard + daily summary (S9) are enough for a single venue; no Meta Cloud API / template‑approval overhead. Review link (G11) uses copy‑link action instead.
- **Open items needing owner input:** final menu/prices/photos, Nepali spelling of शम्भवि, payment provider choice, split-bill remainder policy, whether to collect Wi-Fi registration details, Wi-Fi credentials (configure in app; never store in docs), Google review URL, staff device count, hosting and acceptable ongoing costs.
