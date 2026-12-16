import { notFound } from "next/navigation";

import { AgreementView } from "@/app/(dashboard)/contracts/[id]/agreement-view";
import { requireSession } from "@/lib/auth/session";
import { agreementSide } from "@/lib/contracts/agreement-status";
import { getContract } from "@/lib/data/contracts";
import { listMessages } from "@/lib/data/messages";

export default async function ContractPage({
  params,
}: Readonly<{ params: Promise<{ id: string }> }>) {
  const { id } = await params;
  const session = await requireSession();
  const contract = await getContract(id, session.userId);

  if (!contract || contract.product_type !== "AGREEMENT") notFound();

  const messages = await listMessages(contract.id, session.userId);
  return (
    <AgreementView
      contract={contract}
      side={agreementSide(contract, session.userId)}
      userId={session.userId}
      messages={messages}
    />
  );
}
