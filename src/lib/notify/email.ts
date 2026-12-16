import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Transactional mail through Resend.
 *
 * Deliberately not fatal to the action that triggers it: a signature that was
 * recorded is recorded whether or not the other side could be emailed. But it
 * is never silent either -- the caller is handed the reason and says so,
 * because the objection clock ("sessizlik kabul sayılır") is only fair if the
 * client was actually told the window opened.
 *
 * This was fully disabled for a stretch (commit 807b3f0) pending an in-app
 * notification redesign that never landed -- meaning every event that starts
 * an objection/review clock went out completely silently. Restored rather
 * than left off: a clock nobody is told about is worse than a clock told by
 * email that might occasionally fail to send.
 */
export type SendResult = { ok: true } | { ok: false; reason: string };

export async function sendEmail({
  to,
  subject,
  body,
}: Readonly<{ to: string; subject: string; body: string }>): Promise<SendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM;

  if (!apiKey || !from) {
    return {
      ok: false,
      reason: "email is not configured yet (RESEND_API_KEY and MAIL_FROM are unset)",
    };
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to, subject, text: body }),
    });

    if (!response.ok) {
      const detail = await response.text();
      return { ok: false, reason: `Resend returned ${response.status}: ${detail}` };
    }

    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      reason: error instanceof Error ? error.message : "unknown network error",
    };
  }
}

/**
 * A registered account's address, read with the service role.
 *
 * RLS hides it from the other party for good reason, and that reason does
 * not change here -- this runs on the server, the address is never returned
 * to the browser, and it exists only to put a message in the right inbox.
 */
export async function addressOf(userId: string): Promise<string | null> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("profiles")
    .select("email")
    .eq("id", userId)
    .maybeSingle();

  return data?.email ?? null;
}

/**
 * The address to notify: the registered account's own email first, falling
 * back to a directly-known address for a party who invited someone by email
 * but does not yet have an account. contracts.client_email is largely vestigial
 * now that invites go by public_id (createContract writes "" there), so this
 * resolves to null -- and a clear reason -- for most current contracts rather
 * than silently having nowhere to send.
 */
async function addressFor(toUserId: string | null, fallbackEmail: string): Promise<string | null> {
  if (toUserId) {
    const registered = await addressOf(toUserId);
    if (registered) return registered;
  }
  return fallbackEmail.trim() || null;
}

const appUrlFor = (path: string) => {
  const base =
    process.env.APP_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000");
  return `${base}${path}`;
};

/**
 * A freelancer sent (or, after a revision request or rejection, re-sent) an
 * offer on the client's quote request. The client signing it is what turns
 * the request into a hire, so they hear about it right away.
 */
export async function notifyOfferReceived({
  toUserId,
  contractId,
  contractTitle,
  freelancerName,
  revised,
}: Readonly<{
  toUserId: string;
  contractId: string;
  contractTitle: string;
  freelancerName: string;
  revised: boolean;
}>): Promise<SendResult> {
  const to = await addressOf(toUserId);
  if (!to) return { ok: false, reason: "no address on file for that account" };

  return sendEmail({
    to,
    subject: revised ? `Teklif güncellendi: ${contractTitle}` : `Yeni teklif: ${contractTitle}`,
    body: [
      revised
        ? `${freelancerName} teklifini güncelledi.`
        : `${freelancerName} talebine bir teklif gönderdi.`,
      "",
      `Teklif: ${contractTitle}`,
      `İncele ve imzala: ${appUrlFor(`/contracts/${contractId}`)}`,
      "",
      "Ödeme aranızda, platform dışında yapılır; Lancerix ücret almaz.",
    ].join("\n"),
  });
}

/** The client spent one of the agreement's included revisions. */
export async function notifyRevisionRequested({
  toUserId,
  contractId,
  contractTitle,
  clientName,
  used,
  included,
}: Readonly<{
  toUserId: string;
  contractId: string;
  contractTitle: string;
  clientName: string;
  used: number;
  included: number;
}>): Promise<SendResult> {
  const to = await addressOf(toUserId);
  if (!to) return { ok: false, reason: "no address on file for that account" };

  return sendEmail({
    to,
    subject: `Revizyon isteği: ${contractTitle}`,
    body: [
      `${clientName} bir revizyon istedi (${used}/${included}).`,
      "",
      `Sözleşme: ${contractTitle}`,
      `Notu oku: ${appUrlFor(`/contracts/${contractId}#mesajlar`)}`,
    ].join("\n"),
  });
}

/**
 * A client asking a freelancer to start a project.
 *
 * The brief is not included. It can run to 4000 characters, it is the client's
 * own words about their business, and it belongs behind auth like the rest of
 * the record. The email's job is to get the freelancer to open the request,
 * not to be the request.
 */
export async function notifyProjectRequest({
  toUserId,
  fallbackEmail,
  requestId,
  title,
  clientName,
}: Readonly<{
  toUserId: string | null;
  fallbackEmail: string;
  requestId: string;
  title: string;
  clientName: string;
}>): Promise<SendResult> {
  const to = await addressFor(toUserId, fallbackEmail);
  if (!to) return { ok: false, reason: "no address on file for that account" };

  return sendEmail({
    to,
    subject: `Yeni proje talebi: ${title}`,
    body: [
      `${clientName} seninle bir projeye başlamak istiyor.`,
      "",
      `Proje: ${title}`,
      `Talebi gör: ${appUrlFor(`/freelancer/requests/${requestId}`)}`,
      "",
      toUserId
        ? "Talebi sözleşmeye dönüştürebilir ya da gerekçesiyle reddedebilirsin."
        : "Devam etmek için önce bir hesap oluşturman gerekiyor.",
    ].join("\n"),
  });
}

/**
 * A new message on a contract thread.
 *
 * The body is deliberately not included: the thread is part of the contract
 * record and lives behind auth, and forwarding it into an inbox would put
 * contract correspondence somewhere neither party's RLS reaches. A preview of
 * the first line is enough to tell someone whether to open it now.
 *
 * Debouncing is the caller's job -- see postMessage in
 * contracts/[id]/actions/messages.ts -- because whether to send at all depends
 * on thread state this function has no business reading.
 */
export async function notifyNewMessage({
  toUserId,
  fallbackEmail,
  contractId,
  contractTitle,
  senderName,
  preview,
}: Readonly<{
  toUserId: string | null;
  fallbackEmail: string;
  contractId: string;
  contractTitle: string;
  senderName: string;
  preview: string;
}>): Promise<SendResult> {
  const to = await addressFor(toUserId, fallbackEmail);
  if (!to) return { ok: false, reason: "no address on file for that account" };

  return sendEmail({
    to,
    subject: `Yeni mesaj: ${contractTitle}`,
    body: [
      `${senderName} sözleşme yazışmasına bir mesaj bıraktı.`,
      "",
      `Sözleşme: ${contractTitle}`,
      `"${preview}"`,
      "",
      `Yanıtla: ${appUrlFor(`/contracts/${contractId}`)}`,
      "",
      "Yazışma sözleşme kaydının parçasıdır; buradan yanıtlaman kaydın",
      "eksiksiz kalmasını sağlar.",
    ].join("\n"),
  });
}

/**
 * The daily admin digest -- sent to a fixed ADMIN_DIGEST_EMAIL, not a user
 * lookup, since there is one operator and no in-app concept yet of "who
 * gets ops mail" worth building. The cron only calls this when at least one
 * count is nonzero (no "all clear" noise mail) and only once per calendar
 * day (admin_digest_sends).
 */
export async function notifyAdminDigest({
  staleRequests,
}: Readonly<{ staleRequests: number }>): Promise<SendResult> {
  const to = process.env.ADMIN_DIGEST_EMAIL;
  if (!to) return { ok: false, reason: "ADMIN_DIGEST_EMAIL is not set" };

  return sendEmail({
    to,
    subject: "Lancerix admin özeti",
    body: [
      `Yanıt bekleyen teklif talebi: ${staleRequests}`,
      "",
      `Panel: ${appUrlFor("/admin/requests?durum=stale")}`,
    ].join("\n"),
  });
}

