import { ContractForm } from "@/app/(dashboard)/freelancer/new/contract-form";
import { buildScopeFromListing, kurusToTryInput } from "@/lib/contracts/templates/service-listing";
import { PageHeading } from "@/components/page-shell";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import type { ProjectCategory } from "@/lib/validations/project-category";
import { listPreviousClients } from "@/lib/data/contracts";
import { getProjectRequest, resolveClientPublicId } from "@/lib/data/project-requests";

export default async function NewContractPage({
  searchParams,
}: Readonly<{ searchParams: Promise<{ request?: string }> }>) {
  const session = await requireRole("FREELANCER");
  const { request: requestId } = await searchParams;

  const previousClients = await listPreviousClients(session.userId);

  // Converting a client's request. Anything other than an OPEN request
  // addressed to this freelancer is ignored rather than refused: the wizard
  // still works, it just starts empty, and convert_project_request() is the
  // authority on whether the link is allowed at submit time anyway.
  const request = requestId ? await getProjectRequest(requestId) : null;
  const openForMe =
    request && request.status === "OPEN" && request.freelancer_id === session.userId
      ? request
      : null;

  // A request raised from a listing carries the package: category, price and
  // a scope text generated from the package terms (copied, never linked).
  let listingPrefill: {
    category: ProjectCategory;
    amount: string;
    scopeOfWork: string;
    deliverables: string[];
  } | null = null;
  if (openForMe?.listing_id) {
    const supabase = await createClient();
    const { data: l } = await supabase
      .from("service_listings")
      .select("*")
      .eq("id", openForMe.listing_id)
      .eq("freelancer_id", session.userId)
      .maybeSingle();
    if (l) {
      const category = l.category as ProjectCategory;
      listingPrefill = {
        category,
        amount: kurusToTryInput(Number(l.price_kurus)),
        scopeOfWork: buildScopeFromListing(
          {
            title: l.title,
            category,
            description: l.description,
            priceKurus: Number(l.price_kurus),
            deliveryDays: l.delivery_days,
            revisions: l.revisions,
            includes: l.includes,
            excludes: l.excludes,
          },
          openForMe.brief,
        ),
        deliverables: l.includes,
      };
    }
  }

  const fromRequest = openForMe
    ? {
        id: openForMe.id,
        clientPublicId: await resolveClientPublicId(openForMe.client_id),
        title: openForMe.title,
        brief: openForMe.brief,
        listing: listingPrefill,
      }
    : null;

  return (
    <>
      <PageHeading
        title="Yeni proje"
        subtitle="Anlaşmayı ve aşamalarını kur"
      />

      {/* Keyed by user so two accounts sharing one browser never restore each
          other's half-written contract, and by request so converting one does
          not collide with a draft started from scratch. */}
      <ContractForm
        draftKey={`lancerix:contract-draft:${session.userId}${
          fromRequest ? `:request:${fromRequest.id}` : ""
        }`}
        previousClients={previousClients}
        fromRequest={fromRequest}
      />
    </>
  );
}
