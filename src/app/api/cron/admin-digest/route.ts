import { NextResponse, type NextRequest } from "next/server";

import { notifyAdminDigest } from "@/lib/notify/email";
import { STALE_REQUEST_DAYS } from "@/lib/data/admin-marketplace";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/**
 * Daily operator mail: quote requests a freelancer has left unanswered for
 * STALE_REQUEST_DAYS or more. Skips a zero day and a day already sent (Vercel
 * Hobby cron can refire within its scheduled hour).
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "CRON_SECRET is not set; refusing to run unauthenticated" },
      { status: 500 },
    );
  }

  const authorised =
    request.headers.get("authorization") === `Bearer ${secret}` ||
    request.nextUrl.searchParams.get("secret") === secret;

  if (!authorised) {
    return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  }

  const admin = createAdminClient();
  const today = new Date().toISOString().slice(0, 10);

  const { data: alreadySent, error: checkError } = await admin
    .from("admin_digest_sends")
    .select("id")
    .eq("sent_date", today)
    .maybeSingle();

  if (checkError) {
    return NextResponse.json({ error: checkError.message }, { status: 500 });
  }
  if (alreadySent) {
    return NextResponse.json({ skipped: "already sent today" });
  }

  const staleBefore = new Date(Date.now() - STALE_REQUEST_DAYS * 86_400_000).toISOString();
  const { count, error: countError } = await admin
    .from("project_requests")
    .select("id", { count: "exact", head: true })
    .eq("status", "OPEN")
    .lt("created_at", staleBefore);

  if (countError) {
    return NextResponse.json({ error: countError.message }, { status: 500 });
  }
  const itemCount = count ?? 0;
  if (itemCount === 0) {
    return NextResponse.json({ skipped: "nothing pending" });
  }

  const sent = await notifyAdminDigest({ staleRequests: itemCount });

  if (!sent.ok) {
    // Non-fatal, matching every other notify* call site in this codebase:
    // logged, not thrown, not marked as sent -- tomorrow's run catches it.
    console.error("notifyAdminDigest failed", sent.reason);
    return NextResponse.json({ error: sent.reason }, { status: 502 });
  }

  const { error: markError } = await admin
    .from("admin_digest_sends")
    .insert({ sent_date: today, item_count: itemCount });

  if (markError) {
    return NextResponse.json({ error: markError.message }, { status: 500 });
  }

  return NextResponse.json({ sent: true, itemCount });
}
