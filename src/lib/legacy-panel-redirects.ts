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
];
