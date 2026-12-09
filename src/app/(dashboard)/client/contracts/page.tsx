import type { Route } from "next";
import Link from "next/link";

import { PageHeading } from "@/components/page-shell";
import { ContractList } from "@/components/panel/contract-list";
import { requireRole } from "@/lib/auth/session";
import { listContracts } from "@/lib/data/contracts";

export default async function ClientContractsPage() {
  const session = await requireRole("CLIENT");
  const contracts = await listContracts("client", session.userId);

  return (
    <div className="flex flex-col gap-8">
      <PageHeading
        title="Sözleşmeler"
        subtitle="Freelancer'lardan gelen teklifler ve imzaladığın sözleşmeler."
        action={
          <Link
            href={"/freelancerlar" as Route}
            className="inline-flex items-center rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-brand-foreground transition-colors hover:bg-brand/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            Freelancer bul
          </Link>
        }
      />
      {contracts.length > 0 ? (
        <ContractList contracts={contracts} />
      ) : (
        <p className="text-sm text-muted-foreground">
          Henüz teklif almadın. Bir freelancer seçip teklif istediğinde, gelen teklif burada listelenir.
        </p>
      )}
    </div>
  );
}
