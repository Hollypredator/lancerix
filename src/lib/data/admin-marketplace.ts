import "server-only";

import { createClient } from "@/lib/supabase/server";

/**
 * The admin view of the marketplace (profile -> quote request -> AGREEMENT
 * contract). Reads with the admin's own session: every table here grants
 * admins SELECT through is_admin(). Counts can honestly be zero.
 */

const DAY = 24 * 60 * 60 * 1000;
const since = (days: number) => new Date(Date.now() - days * DAY).toISOString();

/** Freelancers who have not answered an open request for this long are flagged. */
export const STALE_REQUEST_DAYS = 3;
/** Same soft cap as create_profile_boost(). */
export const FEATURED_SLOTS = 12;

export type MarketplaceOverview = {
  users: {
    freelancers: number;
    agencies: number;
    clients: number;
    newLast7Days: number;
    suspended: number;
  };
  profiles: {
    /** Listed freelancers; agencies are counted in listedAgencies. */
    listed: number;
    listedAgencies: number;
    /** Freelancers and agencies together. */
    newlyListed7Days: number;
    featured: number;
    pro: number;
  };
  requests: {
    open: number;
    converted: number;
    declined: number;
    newLast7Days: number;
    staleOpen: number;
  };
  agreements: {
    negotiating: number;
    signed: number;
    fulfilled: number;
    closed: number;
  };
  boosts: { paidLast30Days: number; paidTotal: number };
};

async function count(
  query: PromiseLike<{
    count: number | null;
    error: { message: string } | null;
  }>,
): Promise<number> {
  const { count: n, error } = await query;
  if (error) throw new Error(error.message);
  return n ?? 0;
}

export async function getMarketplaceOverview(): Promise<MarketplaceOverview> {
  const supabase = await createClient();
  const head = { count: "exact" as const, head: true };
  const now = new Date().toISOString();

  const profiles = () => supabase.from("profiles").select("id", head);
  const requests = () => supabase.from("project_requests").select("id", head);
  const agreements = () =>
    supabase
      .from("contracts")
      .select("id", head)
      .eq("product_type", "AGREEMENT");

  const [
    freelancers,
    agencies,
    clients,
    newUsers,
    suspended,
    listed,
    listedAgencies,
    newlyListed,
    featured,
    pro,
    open,
    converted,
    declined,
    newRequests,
    staleOpen,
    negotiating,
    signed,
    fulfilled,
    closed,
    boosts30,
    boostsAll,
  ] = await Promise.all([
    count(profiles().eq("role", "FREELANCER").eq("is_agency", false)),
    count(profiles().eq("role", "FREELANCER").eq("is_agency", true)),
    count(profiles().eq("role", "CLIENT")),
    count(profiles().neq("role", "ADMIN").gte("created_at", since(7))),
    count(profiles().not("suspended_at", "is", null)),
    count(profiles().eq("is_listed", true).eq("is_agency", false)),
    count(profiles().eq("is_listed", true).eq("is_agency", true)),
    count(profiles().eq("is_listed", true).gte("listed_at", since(7))),
    count(profiles().eq("is_listed", true).gt("featured_until", now)),
    count(
      supabase
        .from("freelancer_memberships")
        .select("freelancer_id", head)
        .or(
          `status.eq.ACTIVE,and(status.eq.CANCELED,current_period_end.gt.${now})`,
        ),
    ),
    count(requests().eq("status", "OPEN")),
    count(requests().eq("status", "CONVERTED")),
    count(requests().eq("status", "DECLINED")),
    count(requests().gte("created_at", since(7))),
    count(
      requests()
        .eq("status", "OPEN")
        .lt("created_at", since(STALE_REQUEST_DAYS)),
    ),
    count(
      agreements().in("status", [
        "DRAFT",
        "PENDING_REVIEW",
        "REVISION_REQUESTED",
        "PENDING_SIGNATURES",
      ]),
    ),
    count(agreements().eq("status", "ACTIVE")),
    count(agreements().eq("status", "FULFILLED")),
    count(agreements().in("status", ["REJECTED", "TERMINATED"])),
    count(
      supabase
        .from("profile_boosts")
        .select("id", head)
        .eq("payment_status", "PAID")
        .gte("paid_at", since(30)),
    ),
    count(
      supabase
        .from("profile_boosts")
        .select("id", head)
        .eq("payment_status", "PAID"),
    ),
  ]);

  return {
    users: { freelancers, agencies, clients, newLast7Days: newUsers, suspended },
    profiles: { listed, listedAgencies, newlyListed7Days: newlyListed, featured, pro },
    requests: {
      open,
      converted,
      declined,
      newLast7Days: newRequests,
      staleOpen,
    },
    agreements: { negotiating, signed, fulfilled, closed },
    boosts: { paidLast30Days: boosts30, paidTotal: boostsAll },
  };
}

// ---------------------------------------------------------------------------
// Lists
// ---------------------------------------------------------------------------

type Person = { id: string; fullName: string; publicId: string };

async function peopleById(ids: string[]): Promise<Map<string, Person>> {
  const unique = [...new Set(ids.filter(Boolean))];
  if (unique.length === 0) return new Map();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, public_id")
    .in("id", unique);
  if (error) throw error;
  return new Map(
    (data ?? []).map((p) => [
      p.id,
      { id: p.id, fullName: p.full_name, publicId: p.public_id },
    ]),
  );
}

// ---------------------------------------------------------------------------
// Purchases: Pro membership (Polar subscription) and "Öne çıkar" boosts
// ---------------------------------------------------------------------------

export type Membership = {
  status: string;
  currentPeriodEnd: string | null;
  canceledAt: string | null;
  createdAt: string;
};

export type ProState =
  "active" | "ending" | "past_due" | "pending" | "ended" | "none";

/** Same rule as is_pro(): ACTIVE, or CANCELED with time left in the paid period. */
export function proState(
  m: Membership | null | undefined,
  now = Date.now(),
): ProState {
  if (!m) return "none";
  const periodLeft =
    m.currentPeriodEnd !== null && new Date(m.currentPeriodEnd).getTime() > now;
  if (m.status === "ACTIVE") return "active";
  if (m.status === "CANCELED") return periodLeft ? "ending" : "ended";
  if (m.status === "PAST_DUE") return "past_due";
  if (m.status === "PENDING") return "pending";
  return "none";
}

export const PRO_STATE_LABEL: Record<ProState, string> = {
  active: "Pro · aktif",
  ending: "Pro · iptal edildi, süre bitince düşer",
  past_due: "Pro · ödeme başarısız",
  pending: "Pro ödemesi tamamlanmadı",
  ended: "Pro · sona erdi",
  none: "Pro değil",
};

export function isProState(state: ProState): boolean {
  return state === "active" || state === "ending";
}

async function membershipsFor(ids: string[]): Promise<Map<string, Membership>> {
  if (ids.length === 0) return new Map();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("freelancer_memberships")
    .select(
      "freelancer_id, status, current_period_end, canceled_at, created_at",
    )
    .in("freelancer_id", ids);
  if (error) throw error;
  return new Map(
    (data ?? []).map((m) => [
      m.freelancer_id,
      {
        status: m.status,
        currentPeriodEnd: m.current_period_end,
        canceledAt: m.canceled_at,
        createdAt: m.created_at,
      },
    ]),
  );
}

async function paidBoostsFor(
  ids: string[],
): Promise<Map<string, { count: number; lastPaidAt: string | null }>> {
  const out = new Map<string, { count: number; lastPaidAt: string | null }>();
  if (ids.length === 0) return out;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profile_boosts")
    .select("freelancer_id, paid_at")
    .in("freelancer_id", ids)
    .eq("payment_status", "PAID")
    .order("paid_at", { ascending: false });
  if (error) throw error;
  for (const b of data ?? []) {
    const cur = out.get(b.freelancer_id);
    if (cur) cur.count += 1;
    else out.set(b.freelancer_id, { count: 1, lastPaidAt: b.paid_at });
  }
  return out;
}

/** Freelancer ids that are Pro right now (ACTIVE, or CANCELED with period left). */
export async function currentProIds(): Promise<Set<string>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("freelancer_memberships")
    .select("freelancer_id")
    .or(
      `status.eq.ACTIVE,and(status.eq.CANCELED,current_period_end.gt.${new Date().toISOString()})`,
    );
  if (error) throw error;
  return new Set((data ?? []).map((m) => m.freelancer_id));
}

export type PurchaseMembershipRow = Membership & {
  freelancer: Person | null;
  state: ProState;
};
export type PurchaseBoostRow = {
  id: string;
  freelancer: Person | null;
  days: number;
  paymentStatus: string;
  paidAt: string | null;
  createdAt: string;
};

/** Every Pro membership and the latest boosts, with the freelancer behind each. */
export async function listPurchases(): Promise<{
  memberships: PurchaseMembershipRow[];
  boosts: PurchaseBoostRow[];
}> {
  const supabase = await createClient();
  const [mRes, bRes] = await Promise.all([
    supabase
      .from("freelancer_memberships")
      .select(
        "freelancer_id, status, current_period_end, canceled_at, created_at",
      )
      .order("updated_at", { ascending: false })
      .limit(300),
    supabase
      .from("profile_boosts")
      .select("id, freelancer_id, days, payment_status, paid_at, created_at")
      .order("created_at", { ascending: false })
      .limit(200),
  ]);
  if (mRes.error) throw mRes.error;
  if (bRes.error) throw bRes.error;

  const people = await peopleById([
    ...(mRes.data ?? []).map((m) => m.freelancer_id),
    ...(bRes.data ?? []).map((b) => b.freelancer_id),
  ]);
  const now = Date.now();

  return {
    memberships: (mRes.data ?? []).map((m) => {
      const membership: Membership = {
        status: m.status,
        currentPeriodEnd: m.current_period_end,
        canceledAt: m.canceled_at,
        createdAt: m.created_at,
      };
      return {
        ...membership,
        freelancer: people.get(m.freelancer_id) ?? null,
        state: proState(membership, now),
      };
    }),
    boosts: (bRes.data ?? []).map((b) => ({
      id: b.id,
      freelancer: people.get(b.freelancer_id) ?? null,
      days: b.days,
      paymentStatus: b.payment_status,
      paidAt: b.paid_at,
      createdAt: b.created_at,
    })),
  };
}

export type AdminProfileRow = {
  id: string;
  fullName: string;
  publicId: string;
  isAgency: boolean;
  teamSize: string | null;
  headline: string | null;
  services: string[];
  isListed: boolean;
  listedAt: string | null;
  featuredUntil: string | null;
  suspendedAt: string | null;
  createdAt: string;
  avatarPath: string | null;
  referenceCount: number;
  membership: Membership | null;
  proState: ProState;
  boostsPaid: number;
  lastBoostAt: string | null;
};

export type ProfileFilter = "listed" | "unlisted" | "featured" | "pro" | "all";

export type ProfileKind = "all" | "freelancer" | "agency";

/** Freelancer and agency profiles for moderation, newest listing first. */
export async function listFreelancerProfiles(
  filter: ProfileFilter,
  limit = 100,
  kind: ProfileKind = "all",
): Promise<AdminProfileRow[]> {
  const supabase = await createClient();
  let q = supabase
    .from("profiles")
    .select(
      "id, full_name, public_id, headline, services, is_listed, listed_at, featured_until, suspended_at, created_at, avatar_path, is_agency, team_size",
    )
    .eq("role", "FREELANCER");
  if (kind !== "all") q = q.eq("is_agency", kind === "agency");
  if (filter === "listed") q = q.eq("is_listed", true);
  if (filter === "unlisted") q = q.eq("is_listed", false);
  if (filter === "featured")
    q = q.eq("is_listed", true).gt("featured_until", new Date().toISOString());
  const { data, error } = await q
    .order("listed_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  const rows = data ?? [];

  const counts = new Map<string, number>();
  if (rows.length > 0) {
    const { data: refs, error: refError } = await supabase
      .from("profile_references")
      .select("freelancer_id")
      .in(
        "freelancer_id",
        rows.map((r) => r.id),
      );
    if (refError) throw refError;
    for (const r of refs ?? [])
      counts.set(r.freelancer_id, (counts.get(r.freelancer_id) ?? 0) + 1);
  }

  const ids = rows.map((r) => r.id);
  const [memberships, boosts] = await Promise.all([
    membershipsFor(ids),
    paidBoostsFor(ids),
  ]);
  const now = Date.now();

  return rows.map((p) => ({
    id: p.id,
    fullName: p.full_name,
    publicId: p.public_id,
    isAgency: p.is_agency,
    teamSize: p.team_size,
    headline: p.headline,
    services: p.services ?? [],
    isListed: p.is_listed,
    listedAt: p.listed_at,
    featuredUntil: p.featured_until,
    suspendedAt: p.suspended_at,
    createdAt: p.created_at,
    avatarPath: p.avatar_path,
    referenceCount: counts.get(p.id) ?? 0,
    membership: memberships.get(p.id) ?? null,
    proState: proState(memberships.get(p.id), now),
    boostsPaid: boosts.get(p.id)?.count ?? 0,
    lastBoostAt: boosts.get(p.id)?.lastPaidAt ?? null,
  }));
}

export type AdminRequestRow = {
  id: string;
  title: string;
  status: string;
  createdAt: string;
  client: Person | null;
  freelancer: Person | null;
  freelancerEmail: string;
  contract: { id: string; status: string; reference: string } | null;
};

export type RequestFilter = "open" | "stale" | "converted" | "declined" | "all";

/** Quote requests with both parties and the contract they produced, newest first. */
export async function listRequests(
  filter: RequestFilter,
  limit = 100,
): Promise<AdminRequestRow[]> {
  const supabase = await createClient();
  let q = supabase
    .from("project_requests")
    .select(
      "id, title, status, created_at, client_id, freelancer_id, freelancer_email, contract_id",
    );
  if (filter === "open") q = q.eq("status", "OPEN");
  if (filter === "stale")
    q = q.eq("status", "OPEN").lt("created_at", since(STALE_REQUEST_DAYS));
  if (filter === "converted") q = q.eq("status", "CONVERTED");
  if (filter === "declined") q = q.eq("status", "DECLINED");
  const { data, error } = await q
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  const rows = data ?? [];

  const contractIds = rows
    .map((r) => r.contract_id)
    .filter((id): id is string => Boolean(id));
  const [people, contracts] = await Promise.all([
    peopleById(rows.flatMap((r) => [r.client_id, r.freelancer_id ?? ""])),
    contractIds.length
      ? supabase
          .from("contracts")
          .select("id, status, reference")
          .in("id", contractIds)
      : Promise.resolve({ data: [], error: null }),
  ]);
  if (contracts.error) throw contracts.error;
  const contractById = new Map((contracts.data ?? []).map((c) => [c.id, c]));

  return rows.map((r) => {
    const c = r.contract_id ? contractById.get(r.contract_id) : undefined;
    return {
      id: r.id,
      title: r.title,
      status: r.status,
      createdAt: r.created_at,
      client: people.get(r.client_id) ?? null,
      freelancer: r.freelancer_id
        ? (people.get(r.freelancer_id) ?? null)
        : null,
      freelancerEmail: r.freelancer_email,
      contract: c
        ? { id: c.id, status: c.status, reference: c.reference }
        : null,
    };
  });
}

export type RecentSignup = Person & {
  role: string;
  createdAt: string;
  isListed: boolean;
  isAgency: boolean;
};

export async function listRecentSignups(limit = 6): Promise<RecentSignup[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, public_id, role, created_at, is_listed, is_agency")
    .neq("role", "ADMIN")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []).map((p) => ({
    id: p.id,
    fullName: p.full_name,
    publicId: p.public_id,
    role: p.role,
    createdAt: p.created_at,
    isListed: p.is_listed,
    isAgency: p.is_agency,
  }));
}
