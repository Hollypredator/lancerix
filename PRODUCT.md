# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Freelancer** (primary, pays): Turkish-speaking independent worker (design, software, video, marketing...) who wants to be found and hired for fixed-scope services. Opens the panel to publish listings, see incoming quote requests, turn a request into a signed contract, and manage Pro/boost.
- **Client** (secondary): a person or small company who browses listings, asks one freelancer for a quote, and follows the resulting contracts.
- **Admin**: the founder; operates moderation and users.

## Product Purpose

Lancerix is a freelancer marketing platform only ("reverse Fiverr"): a freelancer publishes fixed-scope service listings, a client filters and picks one and asks for a quote, a contract is generated from the listing package, both parties sign. Success = a freelancer gets found and hired. Revenue is a low-effort freelancer membership (Pro) plus one-time listing boosts; clean exit, not VC growth.

## Positioning

The contract is generated from the listing package, so "found" becomes "hired" in one flow; a request is addressed to exactly one freelancer (no bidding, no auction).

## Operating Context

Direction decided by the founder on 2026-12-08 (docs/designs/lancerix-freelancer-pazar-yeri-v2.md). Scope rule: every feature is judged by "does a freelancer get found and hired?". Delivery seals, objection barrier, tacit acceptance, the security scanner and escrow are out of scope: code stays running, but it is not marketed, extended, or shown in navigation.

## Capabilities and Constraints

- Listings (`/freelancer/listings`), public grid `/ilanlar`, quote request, request inbox `/freelancer/requests`, contract wizard prefilled from the listing, contracts list.
- Freelancer Pro ($9/mo): 20 live listings (free: 3), "Pro" badge, listed first. Boost ($3 one-time, 7 days): featured strip, max 6 per category. No job-guarantee claims anywhere.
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
