import type { Route } from "next";
import Link from "next/link";

import { EmptyState, PageHeading } from "@/components/page-shell";
import { ProjectRequestCard } from "@/components/project-request-card";
import { requireRole } from "@/lib/auth/session";
import { listOutgoingRequests } from "@/lib/data/project-requests";

/**
 * The quote requests this client sent. A request is sent from a freelancer's
 * profile ("Teklif iste"), so this page only follows them; the old "invite
 * your developer" form is gone (ProjectRequestForm stays in the repo, unused).
 */
export default async function ClientRequestsPage() {
  const session = await requireRole("CLIENT");
  const requests = await listOutgoingRequests(session.userId);

  return (
    <div className="flex flex-col gap-8">
      <PageHeading
        title="Tekliflerim"
        subtitle="Freelancer'lardan istediğin teklifler ve durumları."
      />

      {requests.length === 0 ? (
        <EmptyState
          title="Henüz teklif istemedin"
          description="Bir freelancer'ın profilinde 'Teklif iste' dediğinde talebin burada görünür."
        >
          <Link
            href={"/freelancerlar" as Route}
            className="inline-flex items-center rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-brand-foreground hover:bg-brand/90"
          >
            Freelancer bul
          </Link>
        </EmptyState>
      ) : (
        <div className="flex flex-col gap-4">
          {requests.map((request) => (
            <ProjectRequestCard key={request.id} request={request} counterpartyLabel="Freelancer">
              <div className="flex flex-wrap gap-4">
                {request.counterpartyPublicId ? (
                  <Link
                    href={`/freelancerlar/${request.counterpartyPublicId}` as Route}
                    className="text-xs font-semibold text-muted-foreground underline underline-offset-4 hover:text-foreground"
                  >
                    Profili gör
                  </Link>
                ) : null}
                {request.status === "CONVERTED" && request.contract_id ? (
                  <Link
                    href={`/contracts/${request.contract_id}` as Route}
                    className="text-xs font-semibold text-brand underline underline-offset-4"
                  >
                    Teklifi aç →
                  </Link>
                ) : null}
              </div>
            </ProjectRequestCard>
          ))}
        </div>
      )}
    </div>
  );
}
