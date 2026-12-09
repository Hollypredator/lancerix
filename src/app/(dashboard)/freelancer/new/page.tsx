import type { Route } from "next";
import Link from "next/link";

import { AgreementForm } from "@/app/(dashboard)/freelancer/new/agreement-form";
import { EmptyState, PageHeading } from "@/components/page-shell";
import { requireRole } from "@/lib/auth/session";
import { resolveOfferableRequest } from "@/lib/data/offerable-request";
import { getProjectRequest } from "@/lib/data/project-requests";
import { createClient } from "@/lib/supabase/server";
import { DEFAULT_REVISIONS } from "@/lib/validations/agreement";
import { serviceCategory } from "@/lib/validations/services";

/**
 * The offer form. An offer always answers a quote request addressed to this
 * freelancer: freelancers no longer invite clients, so without a request there
 * is nothing to offer on.
 */
export default async function NewOfferPage({
  searchParams,
}: Readonly<{ searchParams: Promise<{ request?: string }> }>) {
  const session = await requireRole("FREELANCER");
  const { request: requestId } = await searchParams;

  const request = resolveOfferableRequest(
    requestId ? await getProjectRequest(requestId) : null,
    session.userId,
  );

  if (!request) {
    return (
      <>
        <PageHeading title="Teklif hazırla" />
        <EmptyState
          title="Teklif, sana gelen bir talepten hazırlanır"
          description="Gelen Talepler'den bir talep seç; başlık ve açıklama teklife hazır gelir."
        >
          <Link
            href={"/freelancer/requests" as Route}
            className="inline-flex items-center rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-brand-foreground hover:bg-brand/90"
          >
            Gelen talepler
          </Link>
        </EmptyState>
      </>
    );
  }

  const supabase = await createClient();
  const { data: me } = await supabase
    .from("profiles")
    .select("services")
    .eq("id", session.userId)
    .maybeSingle();

  return (
    <>
      <PageHeading
        title="Teklif hazırla"
        subtitle="Fiyatı ve kapsamı yaz, müşteri inceleyip imzalasın. Ödeme aranızda yapılır."
      />

      <section className="rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm">
        <p className="font-medium text-foreground">Talep: {request.title}</p>
        <p className="mt-1 whitespace-pre-wrap text-muted-foreground">{request.brief}</p>
      </section>

      <AgreementForm
        mode="create"
        requestId={request.id}
        defaults={{
          title: request.title,
          scopeOfWork: request.brief,
          projectCategory: serviceCategory(me?.services?.[0]) ?? "OTHER",
          amount: "",
          dueDate: "",
          revisionsIncluded: DEFAULT_REVISIONS,
          paymentNote: "",
        }}
      />
    </>
  );
}
