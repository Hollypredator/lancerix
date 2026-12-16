import { notFound } from "next/navigation";

import { AgreementRecord } from "@/app/(dashboard)/contracts/[id]/record/agreement-record";
import { requireSession } from "@/lib/auth/session";
import { hashDocument, renderContractDocument } from "@/lib/contracts/document";
import { getContract } from "@/lib/data/contracts";

/** The signed text of a contract, its hash and who signed when. */
export default async function ContractRecordPage({
  params,
}: Readonly<{ params: Promise<{ id: string }> }>) {
  const { id } = await params;
  const session = await requireSession();
  const contract = await getContract(id, session.userId);

  if (!contract || contract.product_type !== "AGREEMENT") notFound();

  const isFreelancer = contract.freelancer_id === session.userId;
  const isClient = contract.client_id === session.userId;
  const document = renderContractDocument(
    contract,
    contract.milestones,
    {
      freelancerName: isFreelancer ? session.fullName : contract.counterpartyName,
      clientName: isClient ? session.fullName : contract.counterpartyName,
      company: contract.company,
      freelancerPublicId: contract.freelancerPublicId,
      clientPublicId: contract.clientPublicId,
    },
    contract.criteria,
  );

  return (
    <AgreementRecord
      contractId={contract.id}
      reference={contract.reference}
      title={contract.title}
      document={document}
      currentHash={hashDocument(document)}
      signatures={contract.signatures}
    />
  );
}
