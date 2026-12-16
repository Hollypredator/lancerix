/**
 * Panel pages of the pre-marketplace product (escrow earnings, receipts,
 * payout settings, priced listings, delivery approvals, invoice company,
 * platform invoices). Payment now happens outside the platform, so these are
 * out of scope: their files stay in the repo untouched, and anyone reaching
 * the old URL lands on their overview instead.
 */
export const LEGACY_PANEL_REDIRECTS = [
  ...["earnings", "invoices", "settings", "listings"].map((p) => ({
    source: `/freelancer/${p}`,
    destination: "/freelancer",
    permanent: true,
  })),
  ...["approvals", "company", "invoices"].map((p) => ({
    source: `/client/${p}`,
    destination: "/client",
    permanent: true,
  })),
  // Admin screens of the pre-marketplace product (QA queue, reviewers,
  // seals, disputes, platform invoices, monitoring-MRR analytics). Not
  // permanent: their code stays and could come back.
  ...[
    "qa-queue",
    "reviewers",
    "seals",
    "disputes",
    "invoices",
    "analytics",
  ].map((p) => ({
    source: `/admin/${p}`,
    destination: "/admin",
    permanent: false,
  })),
  // Public pages of the pre-marketplace product (guides, case studies,
  // delivery seal, scanner reports, roadmap), deleted 2026-12-16.
  { source: "/ilanlar/:path*", destination: "/freelancerlar", permanent: true },
  ...[
    "/audit", "/contracts/ornek-tahkim", "/guven-mimarisi", "/r", "/rehber",
    "/report", "/reviewer-report", "/teslimat", "/vaka", "/verify", "/yol-haritasi",
  ].map((p) => ({ source: `${p}/:path*`, destination: "/", permanent: true })),
  ...["/case-study", "/delivery-seal", "/guide", "/roadmap", "/trust-architecture"].map((p) => ({
    source: `/en${p}/:path*`,
    destination: "/en",
    permanent: true,
  })),
  // Deleted panel pages of the scanner product.
  ...[
    "/compliance", "/izleme", "/scans", "/settings", "/site-kontrol", "/targets", "/vulnerabilities",
  ].map((p) => ({ source: `${p}/:path*`, destination: "/dashboard", permanent: false })),
];
