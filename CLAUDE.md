# Lancerix — Freelancer Marketplace (listing → quote request → generated contract)

**Direction (founder decision, 2026-12-08): Lancerix is a freelancer marketing
platform only** ("reverse Fiverr"): a freelancer publishes fixed-scope service
listings, a client filters and picks one, asks for a quote, and the contract is
generated from the listing package and signed by both parties. Design doc:
`docs/designs/lancerix-freelancer-pazar-yeri-v2.md`. Goal: low-effort recurring
revenue (freelancer membership), clean exit — not VC growth.

**Scope rule:** every feature is judged by "does a freelancer get found and
hired?". Delivery seals, objection barrier, tacit acceptance, the security
scanner and escrow are OUT of scope: not marketed, not extended. Existing code
for them keeps running; do not build on it and do not market it.

## Marketplace surfaces (the product)

- `service_listings` (migrations `20261208010000`, `20261208020000`): RLS —
  anyone reads PUBLISHED only, owner (FREELANCER) writes own, admin all; DB
  trigger caps 5 new/24h and 20 published per freelancer.
- Public: `/ilanlar` (grid, category filter, 24/page, 60s revalidate) and
  `/ilanlar/[id]`; reads go through `public_listings()` / `public_listing()` /
  `public_completed_counts()` (security definer, return `public_id`, never
  profile uuids, count FULFILLED contracts only). Registered in the middleware
  public list and `sitemap.ts`.
- "Teklif iste": `src/app/ilanlar/actions.ts` → `create_project_request(p_listing_id)`.
  `project_requests` is reused with a `listing_id` column. Rules kept: addressed
  to exactly one freelancer (the listing owner, resolved in SQL), no bidding,
  5 requests/24h. Retired at the listing layer only: "no discovery".
- Freelancer side: `/freelancer/listings` (create, publish/pause),
  `/freelancer/requests` → `/freelancer/new?request=<id>` where the wizard is
  pre-filled from the listing package via
  `src/lib/contracts/templates/service-listing.ts` (versioned text, COPIED into
  the contract row; eser vs vekalet by category).
- Tests that guard this: `src/lib/listings/listings-migration.test.ts` (reads
  the SQL), `src/lib/validations/listing.test.ts`, template test.

- Boost "Öne çıkar" (migration `20261209000000`): one-time Polar product
  (`POLAR_PRODUCT_LISTING_BOOST`, mirror in `.env.local` AND Vercel), 7 days per
  listing, max 6 featured per category. `featured_until` is written ONLY by the
  webhook via `apply_listing_boost` (service_role); a trigger blocks owners.
  Flow: `boostListing` action → `create_listing_boost` RPC (PENDING row) →
  `createListingBoostCheckout` (metadata `listing_boost_id`) → `order.paid`
  webhook. Strip on `/ilanlar` page 1 via `public_featured_listings`, labeled
  "Öne çıkan". Missing product id fails loudly in production.

- Freelancer Pro (migration `20261209010000`, `/freelancer/pro`): Polar
  subscription `POLAR_PRODUCT_FREELANCER_PRO` (mirror in Vercel). Own table
  `freelancer_memberships` (NOT `monitoring_subscriptions`). `is_pro()` reads the
  live row: ACTIVE, or CANCELED while `current_period_end` is in the future.
  Sells 20 live listings (free: 3, enforced in `enforce_listing_limits`), a
  "Pro" badge, Pro listed first in `public_listings`. No job promise in copy.
  Webhook syncs via metadata `freelancer_membership_id`.

- Panels (2026-12-09, `PRODUCT.md`): role nav in `src/app/(dashboard)/layout.tsx`
  is marketplace-only (freelancer: Genel Bakış, İlanlarım, Gelen Talepler,
  Sözleşmeler, Pro; client: Genel Bakış, İlanlara Göz At, Tekliflerim, Şirket,
  Faturalar). Legacy screens (seal, tahkim, security, escrow earnings) keep
  their URLs but are not in the nav. Shared list: `components/panel/contract-list.tsx`.

Not built yet: listing moderation (see TODOS.md), search/filters beyond category,
seeding the first 20 listings.
TODOS.md), search/filters beyond category, seeding the first 20 listings.

---

# Legacy product notes (pre-2026-12-08 pivot, kept for the dormant code)

# Lancerix — Technical Arbitration & Verification Protocol (Proof of Delivery + Security QA)

Lancerix's core mission (as reunified on 2026-10-06) is to solve the critical
software delivery dispute and payment extortion problem between freelancers and
clients:
1. **Kriptografik Teslimat Kanıtı (Proof of Delivery):** Objective, timestamped,
   SHA-256 sealed proof of working code, API endpoints, DOM state, and deployment.
2. **Teknik Hakemlik & Uyuşmazlık Çözümü:** Protecting freelancers against
   arbitrary, bad-faith "Beğenmedim / Ayıplı İfa" payment withholding. A binding
   neutral expert record (`contracts/[id]/record`) under TBK art. 473-477.
3. **Objektif İtiraz Saati & Bariyeri:** Clients cannot unilaterally reject
   without citing specific breached acceptance criteria and reproduction steps;
   unanswered deliveries auto-accept when the review window closes.
4. **Gömülü Güvenlik & Pentest Katmanı:** The autonomous security hygiene engine
   (`src/lib/security/vuln-engine.ts`) serves both as an embedded quality gate
   on deliveries ("Temel güvenlik açıklarından arındırılmış teslimat onayı") and
   as a standalone asset scanning/monitoring suite (`/dashboard`, `/targets`, `/scans`).

## Product Architecture & Unification (2026-10-06)

This codebase combines both pillars into a unified platform:
- **Hakemlik & Protokol (`/freelancer`, `/client`, `/contracts`):**
  Contract signing, structured acceptance criteria (`acceptance_criteria`),
  delivery state machine (`deliveries`, `delivery_events`), review countdown clock,
  and dispute resolution record.
- **Güvenlik & Pentest (`/dashboard`, `/targets`, `/scans`, `/vulnerabilities`):**
  Passive, non-destructive web security hygiene scanning, SSL/TLS audit, sensitive
  path inspection, and SOC 2 / OWASP compliance mapping.

## Honest positioning (non-negotiable)

The scanning engine (`src/lib/security/vuln-engine.ts`) does exactly what a
visitor's browser could already do: one `fetch()`, a handful of harmless
probes (`/.git/HEAD`, `/.env`, `/.well-known/security.txt`), header
inspection, and cheerio-based form/cookie analysis. It does **not** run
Nuclei, does not query a CVE database, does not attempt IDOR/injection/auth
bypass, and cannot guarantee zero false positives (it's a rule-based
checker, not a validated PoC engine).

- Never market or label this as "penetration testing," "CVE scanning," or
  claim a specific CVE/OWASP-category coverage the engine doesn't run.
  "CVSS score" in the UI is labeled "Risk Puanı" for exactly this reason —
  it's a severity-derived internal number, not a real CVSS calculation.
- The public report (`src/app/audit/[scanId]/page.tsx`) carries an explicit
  "what this scan is and isn't" disclosure box (2026-10-01) — keep it
  whenever that page is touched; this is the page that gets embedded/shared
  externally as a trust signal, so it's the highest-stakes place for this
  to stay honest.
- OWASP Top 10 references are fine as a *categorization taxonomy* for
  findings (`src/lib/security/compliance.ts` maps findings to OWASP/SOC 2
  controls) — never as a claim that all 10 categories were actively tested.
- Nuclei CLI (v3.11.1) and its templates are provisioned on the local dev
  machine for a **future, not-yet-built** active-scanning tier — see
  `coban-main-design-20260913-180412.md`'s Approach C. Building it requires
  DNS-verified domain ownership, a revocable consent ledger, a template
  whitelist, and its own worker (Vercel's 300s limit can't run a 2,000+
  template Nuclei scan) — do not casually wire raw Nuclei into the existing
  passive-scan path.

## Core surfaces

- **Marketing homepage** (`src/app/home-client.tsx`,
  `src/lib/i18n/dictionaries/home.ts`) — hero, positioning, an instant
  free-scan widget (`src/components/home/instant-audit-scanner.tsx`), and
  the pricing section (`id="fiyat"`). TR is the source of truth; EN is a
  parallel mirror under `/en` (see `src/lib/i18n/config.ts`'s
  `PUBLIC_ROUTES`).
- **Security dashboard** (signed-in, `src/app/(dashboard)/`):
  `dashboard` (command center), `targets` (registered URLs + DNS_TXT/
  META_TAG ownership verification, `src/lib/security/verifier.ts`), `scans`
  (per-target scan history, live agent log terminal), `vulnerabilities`
  (cross-target open findings list), `compliance` (OWASP Top 10 / SOC 2
  mapping, `src/lib/security/compliance.ts`), `settings/api-keys`,
  `settings/integrations` (Slack/Discord/generic webhook alerts,
  `src/lib/notify/webhook.ts`), `settings/white-label` (Ajans-plan-gated
  branding, see below), and the still-live `izleme` (continuous monitoring
  subscriptions) and `site-kontrol` (one-time scan purchase + admin
  free-trial) pages inherited from the pre-pivot product.
- **Public developer API** — `POST /api/v1/scan`
  (`src/app/api/v1/scan/route.ts`), authenticated with a `lx_sec_...` key
  (`src/app/(dashboard)/api-key-actions.ts`, sha256-hashed at rest). **Only
  scans a target the caller already verified through the dashboard** — it
  does not auto-create or auto-verify a target from an API call (fixed
  2026-10-01; the previous `MANUAL_EXEMPT` auto-verify path let any API key
  holder scan any URL with zero ownership proof, exactly the kind of gap a
  leaked key could exploit at scale). `verifyTargetAction`
  (`src/app/(dashboard)/security-actions.ts`) is the only way a target
  becomes verified; `startSecurityScanAction` and the API route both check
  `is_verified` before scanning.
- **Public audit report** — `GET /audit/[scanId]`
  (`src/app/audit/[scanId]/page.tsx`), no auth required (listed in
  `PUBLIC_ROUTES`, `src/lib/supabase/middleware.ts`). SHA-256 sealed,
  supports white-label branding (see below), embeddable via
  `GET /api/badge/[targetId]`.

## Database (security_* tables, `supabase/migrations/2026092{7,7,7}*.sql`)

`security_targets`, `security_scans`, `security_vulnerabilities`,
`security_scan_logs`, `security_api_keys`, `security_integrations`,
`security_agency_branding` — every one RLS'd to `user_id = auth.uid() or
is_admin()` (branding's `select` policy is deliberately `using (true)` so
the public report page can read it for a stranger). No `security_*` table
tracks billing/plan state — subscriptions (below) live entirely in
`monitoring_subscriptions`, a pre-pivot table this product reuses rather
than duplicates.

## Subscriptions & billing (Polar, `POLAR_ORGANIZATION_ID` in env)

There is **one** subscription product line, not per-tier duplicates:
`monitoring_subscriptions` (`subscriber_id`, `plan_id` in `MONITORING` |
`AGENCY`, `status`, `provider_reference`) with real, live Polar products
(`POLAR_PRODUCT_MONITORING`, `POLAR_PRODUCT_AGENCY`; checkout via
`createMonitoringCheckout` in `src/lib/polar.ts` — no `amount` override, no
fallback product, same regional-pricing discipline as every other Polar
checkout here). Canonical pricing lives in `MONITORING_PLANS`
(`src/lib/validations/monitoring.ts`), **not** in homepage copy — always
read the actual prices from there before writing a number anywhere:

- `MONITORING` ("İzleme"): ₺799/$79/€79 per month, 3 sites.
- `AGENCY` ("Ajans"): ₺3.500/$349/€349 per month, 5 sites, `whiteLabel:
  true`.

**White-labeling is an Ajans-plan feature, not a separate product.** A
homepage-copy-only "$499/mo" and "$299/mo Agency" tier existed briefly in
the 2026-09-27 pivot with no backing Polar product or subscription table —
reconciled 2026-10-01 by gating `security_agency_branding` behind an active
`monitoring_subscriptions` row (`plan_id='AGENCY', status='ACTIVE'`) via
`hasActiveAgencySubscription()` (`src/app/(dashboard)/agency-branding-actions.ts`).
Both the settings-page write path and the public report's read path
re-check the live subscription rather than trusting the branding row's own
`is_active` flag — a canceled Ajans subscription stops white-labeling
reports the same day, the same "ACTIVE status is the authorization" rule
`src/lib/qa/monitoring-run.ts` already applies to scanning itself. Do not
build a second, differently-priced Agency product without archiving or
reconciling this one first.

**One-time purchase**: the standalone package system inherited from the
pre-pivot product (`src/lib/validations/standalone-qa.ts`,
`STANDALONE_PACKAGE_IDS`). `BASIC`/`PRO`/`FULL` are archived in Polar (zero
real customers, ever) and no longer marketed, though still technically
orderable from `/site-kontrol`. The one live, purchasable package is
`DISPUTE_SHIELD` (internal id only — user-facing label is **"Güvenlik
Mührü & Denetim"**, merged into the security brand 2026-09-27/2026-10-01):
₺349/$29/€29, bundling the four checks with actual evidentiary value
(interaction scan, form validation, dead links, visual overflow). A $29/mo
"Retainer" tier is shown as a non-interactive "coming soon" card — real
usage metering is deliberately deferred; don't build it speculatively.

**Every Polar product ID env var must be mirrored in both `.env.local` and
Vercel production env vars** (`vercel env add/rm ... production`) — they
drift independently and a missing production var silently falls back to
the wrong product or a generic checkout.

## AI remediation

`src/lib/security/remediation-agent.ts` (`generateRemediationPatch`, uses
`gpt-4o-mini` via `OPENAI_API_KEY`, gracefully falls back to a static
message with no key or on any LLM error) is wired into both scan paths via
`enrichFindingsWithRemediation()` — every finding's `remediation_patch` is
LLM-tailored to the actual target/evidence, not a fixed string per finding
type. If you add a third place that inserts into `security_vulnerabilities`,
call this enrichment there too or findings will ship generic patches again.

## Layout

```
src/app/(dashboard)/targets          register + verify scan targets (DNS_TXT/META_TAG)
src/app/(dashboard)/scans            scan history, live agent log terminal
src/app/(dashboard)/vulnerabilities  cross-target open findings
src/app/(dashboard)/compliance       OWASP Top 10 / SOC 2 mapping
src/app/(dashboard)/settings         api-keys, integrations, white-label
src/app/(dashboard)/izleme           continuous monitoring subscriptions (pre-pivot, still active)
src/app/(dashboard)/site-kontrol     one-time scan purchase + admin free-trial (pre-pivot, still active)
src/app/api/v1                       public developer REST API
src/app/api/badge                    embeddable security badge
src/app/audit/[scanId]               public, no-auth audit report
src/lib/security                     vuln-engine, verifier, compliance, remediation-agent, types
src/app/(dashboard)/contracts        DORMANT -- Faz 1 contract-bound QA, not navigated to
src/app/(dashboard)/freelancer       DORMANT -- Faz 1 marketplace role
src/app/(dashboard)/client           DORMANT -- Faz 1 marketplace role
src/lib/escrow                       DORMANT -- Faz 2 escrow state machine, never activated
src/lib/tax                          DORMANT -- stopaj/e-invoice, Faz 2 only
supabase/migrations                  schema, RLS policies -- both active and dormant tables
```

## Non-negotiable rules

**Honest scanning language.** See "Honest positioning" above — this is the
rule most likely to be silently violated by copy-only changes (a new
homepage section, a new plan description) that don't touch code.

**Security.** RLS on every table, no exceptions. A target's ownership
verification (`is_verified`) gates every scan trigger — UI action, and API
route alike; never let a new scan-triggering code path skip this check
(the exact bug fixed 2026-10-01 in `POST /api/v1/scan`).

**Subscriptions.** A feature gated by a paid plan (white-label, API rate
limits if added later) must check the **live** `monitoring_subscriptions`
row at the point of use, not a cached/stale flag set at write time.

**Types.** Strict TypeScript, no `any` — use `Tables<"table_name">` from
`src/lib/supabase/database.types.ts` for typed Supabase query results
instead of casting to `any`. Zod for every form and API boundary. Server
Actions for mutations, with `revalidatePath`. Secrets come from env vars
only — never hardcoded.

**Money** (wherever it still applies — Polar checkout amounts, the dormant
escrow ledger). Every amount is an integer of minor units (kurus for TRY,
cents for USD/EUR). Regional pricing (TRY/USD/EUR) is a willingness-to-pay
decision set independently on each Polar product — never derive one
currency from another algorithmically.

## Environment

Docker is not used on this machine. Verify schema changes against a hosted
Supabase project (`supabase db push`), never `supabase start` / `supabase
db reset`. If a migration references `gen_random_bytes()` or another
pgcrypto function, schema-qualify it as `extensions.gen_random_bytes(...)`
— this hosted project has pgcrypto installed in the `extensions` schema,
outside `public`'s default search_path, and an unqualified call fails with
"function does not exist" even though `create extension if not exists
pgcrypto` succeeds.

Run `npm run test` (vitest), `npm run typecheck`, and `npm run lint` before
considering a change done. `npm run build` needs the three `NEXT_PUBLIC_*`
vars. Production deploys go through `vercel deploy --prod` (project
`samed-s-projects/lancerix`) — a plain `git push` to `main` does not deploy
by itself unless GitHub auto-deploy is separately confirmed active; push to
GitHub *and* deploy to Vercel are two different actions here.

## Skill routing

When the user's request matches an available skill, invoke it via the Skill tool. When in doubt, invoke the skill.

Key routing rules:
- Product ideas/brainstorming → invoke /office-hours
- Strategy/scope → invoke /plan-ceo-review
- Architecture → invoke /plan-eng-review
- Design system/plan review → invoke /design-consultation or /plan-design-review
- Full review pipeline → invoke /autoplan
- Bugs/errors → invoke /investigate
- QA/testing site behavior → invoke /qa or /qa-only
- Code review/diff check → invoke /review
- Visual polish → invoke /design-review
- Ship/deploy/PR → invoke /ship or /land-and-deploy
- Save progress → invoke /context-save
- Resume context → invoke /context-restore
- Author a backlog-ready spec/issue → invoke /spec
