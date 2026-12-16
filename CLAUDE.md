# Lancerix — Freelancer Marketplace (profile + references → quote request → contract)

**Direction (founder decision, 2026-12-08, corrected 2026-12-09): Lancerix is a
freelancer marketing platform only** ("reverse Fiverr", like picking a UGC
creator). Freelancers do NOT post priced listings: a freelancer signs up free,
completes a PROFILE and adds REFERENCE PROJECTS; a client browses/filters the
directory, picks one freelancer and asks that one for a quote; price and scope
come from the quote exchange, then a contract is signed. Goal: low-effort
recurring revenue (freelancer membership), clean exit, not VC growth.

**Scope rule:** every feature is judged by "does a freelancer get found and
hired?". The only thing kept from the pre-marketplace product is the contract
agreement area (AGREEMENT contracts). The security scanner, monitoring, QA,
delivery seals, arbitration and escrow code was deleted on 2026-12-16; its
database tables still exist and are unused. Do not bring any of it back.

## Marketplace surfaces (the product)

- Profiles (migration `20261209020000_freelancer_profiles.sql`): `profiles.is_listed`
  / `listed_at` / `featured_until`, table `profile_references` (free 3, Pro 20,
  trigger `enforce_reference_limit`), `profile_boosts`. A DB trigger refuses to
  list a profile without headline, bio (20+ chars), one service and one
  reference; deleting the last reference unlists. `featured_until` is written
  ONLY by the webhook via `apply_profile_boost` (service_role).
- Public: `/freelancerlar` (grid, category filter via `SERVICE_CATALOG` service
  values, 24/page, 60s revalidate, featured strip) and `/freelancerlar/[publicId]`
  (bio, reference projects, "Teklif iste" box). Reads go through
  `public_freelancers()` / `public_featured_freelancers()` / `public_freelancer()`
  (security definer, return `public_id`, never uuids/email/iban; Pro first, then
  newest). Data layer `src/lib/data/freelancers.ts`, card
  `src/components/freelancer-card.tsx`, registered in the middleware public list
  and `sitemap.ts`. `/ilanlar*` permanently redirects here.
- SEO + disclosure (2026-12-13): `/freelancerlar/hizmet/[slug]` is one landing
  page per catalog service (slug = value with `-`, `src/lib/directory/service-pages.ts`;
  noindex while empty, in the sitemap once a listed profile offers it;
  `?hizmet=` on the hub canonicals to it). `/freelancerlar/siralama-politikasi`
  states the ordering and paid slots in plain words: change it whenever
  `public_freelancers` ordering, boost slots or listing rules change. The paid
  strip uses `src/components/featured-heading.tsx` ("ücretli öne çıkarma").
  No city pages: `location` is free text and freelancers work remotely.
- Agencies (migration `20261216000000_agency_profiles.sql`): a FREELANCER
  account with `profiles.is_agency` (+ optional `team_size`), chosen on
  `/freelancer/profile`. Listed at `/ajanslar`, never mixed with freelancers:
  the listing RPCs take `p_agency` (default false). Same profile page, quote,
  contract, Pro and boost. Signup has an "Ajansım" choice (`/register?tip=ajans`,
  `signupMetadata` + `handle_new_user`), the panel switches to agency wording
  via `isAgencyAccount()`, and the homepage has `agency-showcase.tsx`.
- Quote: `src/app/freelancerlar/actions.ts` calls
  `create_project_request(p_freelancer_public_id, p_title, p_brief)`: one
  freelancer, no bidding, 5 requests/24h, client writes title + brief.
- Freelancer panel: `/freelancer/profile` (references, publish toggle, boost),
  `/freelancer/requests` → `/freelancer/new?request=<id>` (wizard; the listing
  prefill only applies to legacy requests with a `listing_id`).
- Boost "Öne çıkar": one-time Polar product `POLAR_PRODUCT_LISTING_BOOST`
  (reused; mirror in `.env.local` AND Vercel), 7 days, max 12 featured.
  `createProfileBoostCheckout` (metadata `profile_boost_id`) → `order.paid`
  webhook → `apply_profile_boost`. Missing product id fails loudly in production.
- Freelancer Pro (migration `20261209010000`, `/freelancer/pro`): Polar
  subscription `POLAR_PRODUCT_FREELANCER_PRO`, table `freelancer_memberships`,
  `is_pro()` reads the live row. Sells 20 reference projects (free 3), a "Pro"
  badge and listing first. No job promise in copy.
- The old listing model is gone from the code; its tables remain unused.
- Panels (`PRODUCT.md`): nav in `src/app/(dashboard)/layout.tsx` (freelancer: Genel
  Bakış, Profilim, Gelen Talepler, Sözleşmeler, Pro; client: Genel Bakış, Freelancer
  Bul, Tekliflerim, Sözleşmeler).
- AGREEMENT contracts (migration `20261210000000_agreement_contracts.sql`): the
  marketplace contract. **Payment is off-platform; Lancerix takes no fee.** An
  offer is a `contracts` row with `product_type='AGREEMENT'`, `due_date`,
  `payment_note`, `revisions_included` (0-10) and `revisions_used`, created only
  from an OPEN request addressed to the freelancer (`createAgreement` in
  `src/app/(dashboard)/agreement-actions.ts`; freelancers no longer invite
  clients). The client asks for changes (`request_revision`) or rejects; the
  freelancer edits via `update_agreement_terms` (`/contracts/[id]/duzenle`).
  After both sign, the client spends included revisions with
  `use_revision_right` (row lock + table check). `/contracts/[id]` renders
  `agreement-view.tsx` and returns 404 for any other `product_type`;
  the signed text is `agreementBody` in `src/lib/contracts/document.ts`.
- URLs of deleted pages redirect through `src/lib/legacy-panel-redirects.ts`
  (wired in `next.config.ts`).
- `database.types.ts`: a full `supabase gen types` with CLI v2.75 rewrites the
  file and drops tables the dormant code uses; patch new columns/RPCs by hand
  until a deliberate full regen.
- Tests: `src/lib/directory/freelancer-profiles.test.ts` plus the older listing,
  boost and Pro tests.

- Profile media (migration `20261210020000_profile_media_links.sql`): profile
  photo (`avatar_path`), cover (`cover_path`), one image per reference
  (`image_path` + `image_frame` none/phone/desktop, rendered as CSS mockups by
  `src/components/device-frame.tsx`), `social_links` jsonb (Behance, Dribbble...,
  max 8, platform detected by host) and `intro_video_id` (YouTube id only,
  embedded via youtube-nocookie; we never host video). Uploads go through
  `src/lib/profile-media-server.ts`: magic-byte check, sharp converts to WebP and
  resizes, stored in the public bucket `profile-media` under `<public_id>/`
  (never the uuid). Storage RLS and a trigger keep each user in their own folder.
  Edited on `/freelancer/profile`.

Not built yet: profile moderation (see TODOS.md), search/filters beyond category,
seeding the first 20 profiles.

## Rules

- RLS on every table, no exceptions.
- Strict TypeScript, no `any`; use `Tables<"table_name">` for Supabase rows. Zod
  for every form and API boundary. Server Actions for mutations, with
  `revalidatePath`. Secrets come from env vars only.
- Money is an integer of minor units. Regional prices (TRY/USD/EUR) are set
  independently on each Polar product, never derived from one another.
- Every Polar product id env var is mirrored in `.env.local` AND Vercel.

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
