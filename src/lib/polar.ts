import "server-only";


import { Polar } from "@polar-sh/sdk";

/**
 * One-time "Öne çıkar" checkout for a freelancer PROFILE (the model since
 * 2026-12-09). Same Polar product as before (POLAR_PRODUCT_LISTING_BOOST), only
 * the metadata differs: the webhook applies the boost by profile_boost_id.
 */
export async function createProfileBoostCheckout(
  boostId: string,
  customerIpAddress?: string,
): Promise<string> {
  const accessToken = process.env.POLAR_ACCESS_TOKEN;
  const productId = process.env.POLAR_PRODUCT_LISTING_BOOST;
  if (!accessToken || !productId) {
    if (process.env.NODE_ENV === "production") {
      console.error("POLAR_PRODUCT_LISTING_BOOST or POLAR_ACCESS_TOKEN is not configured.");
      throw new Error("Öne çıkarma şu an kullanılamıyor.");
    }
    console.warn("Polar boost product missing. Generating mock checkout URL.");
    return `/freelancer/profile?boost=mock&boostId=${boostId}`;
  }

  const polar = new Polar({ accessToken });
  const appUrl = process.env.APP_URL ?? "https://www.lancerix.com";

  try {
    const checkout = await polar.checkouts.create({
      products: [productId],
      metadata: { profile_boost_id: boostId },
      successUrl: `${appUrl}/freelancer/profile?boost=ok`,
      customerIpAddress,
    });
    return checkout.url;
  } catch (err) {
    console.error("Polar profile boost checkout error:", err);
    throw new Error("Ödeme linki oluşturulamadı.");
  }
}

/**
 * Polar subscription checkout for Freelancer Pro. Same rules as the other
 * subscription checkout: regional prices live on the Polar product (no
 * amount/currency override), no fallback product, and a missing product id
 * fails loudly in production (mock URL only outside it).
 */
export async function createFreelancerProCheckout(
  membershipId: string,
  customerIpAddress?: string,
): Promise<string> {
  const accessToken = process.env.POLAR_ACCESS_TOKEN;
  const productId = process.env.POLAR_PRODUCT_FREELANCER_PRO;
  if (!accessToken || !productId) {
    if (process.env.NODE_ENV === "production") {
      console.error("POLAR_PRODUCT_FREELANCER_PRO or POLAR_ACCESS_TOKEN is not configured.");
      throw new Error("Pro üyelik şu an kullanılamıyor.");
    }
    console.warn("Polar Freelancer Pro product missing. Generating mock checkout URL.");
    return `/freelancer/pro?pro=mock&membershipId=${membershipId}`;
  }

  const polar = new Polar({ accessToken });
  const appUrl = process.env.APP_URL ?? "https://www.lancerix.com";

  try {
    const checkout = await polar.checkouts.create({
      products: [productId],
      metadata: { freelancer_membership_id: membershipId },
      successUrl: `${appUrl}/freelancer/pro?pro=ok`,
      customerIpAddress,
    });
    return checkout.url;
  } catch (err) {
    console.error("Polar Freelancer Pro checkout error:", err);
    throw new Error("Ödeme linki oluşturulamadı.");
  }
}
