# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Freelancer** (primary, pays for Pro): Turkish-speaking independent worker (design, software, video, marketing...) who wants to be found and hired. Opens the panel to complete a profile with reference projects, answer quote requests with offers, and follow signed agreements.
- **Client** (secondary, never pays): a person or small company who browses the directory, asks a freelancer for a quote, reviews the offer and signs it.
- **Admin**: the founder; operates moderation and users.

## Product Purpose

Lancerix is a freelancer marketing platform only ("reverse Fiverr"): a freelancer completes a profile and adds reference projects, a client filters the directory, picks a freelancer and asks for a quote, the freelancer answers with an offer (scope, total price, due date, included revisions, payment note), the client may ask for changes, and both sign. **Payment happens between the parties outside the platform; Lancerix takes no fee on work and holds no money** (founder, 2026-12-09). After signing, the platform only counts the included revisions the client uses. Success = a freelancer gets found and hired. Revenue is a low-effort freelancer membership (Pro) plus one-time profile boosts; clean exit, not VC growth.

## Positioning

A quote request becomes a signed agreement in one flow: the offer is the contract text. No escrow, no commission.

## Operating Context

Direction decided by the founder on 2026-12-08 (docs/designs/lancerix-freelancer-pazar-yeri-v2.md). Scope rule: every feature is judged by "does a freelancer get found and hired?". Delivery seals, objection barrier, tacit acceptance, the security scanner and escrow are out of scope: code stays running, but it is not marketed, extended, or shown in navigation.

## Capabilities and Constraints

- Profile + reference projects (`/freelancer/profile`), public directory `/freelancerlar`, quote request from a profile, request inbox `/freelancer/requests`, offer form `/freelancer/new?request=<id>`, AGREEMENT contract view `/contracts/[id]` (sign, ask for changes, reject, revision rights), contract lists for both roles.
- Freelancer Pro: more reference projects (free 3, Pro 20), "Pro" badge, listed first. Boost (one-time, 7 days): featured strip. No job-guarantee claims anywhere.
- Escrow earnings, receipts, payout settings, priced listings, delivery approvals and platform invoices are out of scope; their URLs redirect to the overviews (`src/lib/legacy-panel-redirects.ts`).
- Money is integer kurus; Turkish UI copy; TR is source of truth.
- Dashboard role nav lives in `src/app/(dashboard)/layout.tsx`; shell primitives in `src/components/page-shell.tsx` and `dashboard-nav.tsx`.

## Brand Commitments

Existing look is kept for the panels: blue brand token (`--brand`), Outfit display / Plus Jakarta Sans body, tokens in `src/app/globals.css`. The founder chose to keep and simplify it (2026-12-09), not replace it.

## Evidence on Hand

No customers, testimonials or completed contracts yet; the listings table is empty. Never fabricate stats, earnings, reviews or counts in the UI.

## Product Principles

1. Found, then hired: every panel screen points at the next step toward a signed contract.
2. Honest by default: no promises of work, no invented numbers; empty states say what to do.
3. One obvious next action per screen; legacy products are not surfaced.
4. Money and plan limits are shown plainly (what is free, what Pro adds).

## Accessibility & Inclusion

Turkish-first copy, visible focus, AA contrast, touch targets 44px on mobile, no information by color alone.
