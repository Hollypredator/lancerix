import type { Route } from "next";
import Link from "next/link";
import { PencilLine, XCircle } from "lucide-react";

import { ContractActions } from "@/app/(dashboard)/contracts/[id]/contract-lifecycle";
import { ContractStatusBadge } from "@/app/(dashboard)/contracts/[id]/contract-status-badge";
import { MessageThread } from "@/app/(dashboard)/contracts/[id]/message-thread";
import { RevisionRights } from "@/app/(dashboard)/contracts/[id]/revision-rights";
import { SignContract } from "@/app/(dashboard)/contracts/[id]/signing";
import { Money } from "@/components/money";
import { PageHeading, Panel } from "@/components/page-shell";
import type { AgreementSide } from "@/lib/contracts/agreement-status";
import type { ContractRow, Signature } from "@/lib/data/contracts";
import type { MessageRow } from "@/lib/data/messages";
import { PROJECT_CATEGORY_INFO } from "@/lib/validations/project-category";

type Side = AgreementSide;

const STEPS = ["Teklif gönderildi", "İmza bekliyor", "İmzalandı"] as const;

function stepIndex(status: string, signatureCount: number): number {
  if (status === "ACTIVE" || status === "FULFILLED") return 2;
  if (signatureCount > 0) return 1;
  return 0;
}

/**
 * The marketplace contract: an offer the client signs, then a count of
 * included revisions. Payment, delivery and acceptance happen outside the
 * platform, so none of the QA, milestone, delivery or arbitration panels of
 * the legacy page appear here.
 */
export function AgreementView({
  contract,
  side,
  userId,
  messages,
}: Readonly<{
  contract: ContractRow & { signatures: Signature[] };
  side: Side;
  userId: string;
  messages: MessageRow[];
}>) {
  const signed = contract.status === "ACTIVE" || contract.status === "FULFILLED";
  const openForSignature = ["DRAFT", "PENDING_SIGNATURES", "PENDING_REVIEW"].includes(contract.status);
  const editable = side === "freelancer" && ["REVISION_REQUESTED", "REJECTED"].includes(contract.status);
  const current = stepIndex(contract.status, contract.signatures.length);

  return (
    <>
      <PageHeading
        title={contract.title}
        subtitle={
          <span>
            {contract.reference} ·{" "}
            {contract.counterpartyPublicId && side === "client" ? (
              <Link
                href={`/freelancerlar/${contract.counterpartyPublicId}` as Route}
                className="hover:text-brand hover:underline"
              >
                {contract.counterpartyName}
              </Link>
            ) : (
              contract.counterpartyName
            )}{" "}
            ile
          </span>
        }
        action={
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-medium text-foreground/80">
              {PROJECT_CATEGORY_INFO[contract.project_category].label}
            </span>
            <ContractStatusBadge status={contract.status} productType="AGREEMENT" />
          </div>
        }
      />

      {side === "observer" ? (
        <p className="rounded-xl border border-border bg-muted px-4 py-3 text-sm text-muted-foreground">
          Bu teklifi taraf olarak değil, yönetici olarak görüntülüyorsun. Buradan işlem yapılamaz.
        </p>
      ) : null}

      {contract.status !== "REJECTED" && contract.status !== "REVISION_REQUESTED" ? (
        <ol aria-label="Teklif durumu" className="flex flex-wrap items-center gap-2 text-sm">
          {STEPS.map((label, i) => (
            <li key={label} className="flex items-center gap-2">
              <span
                aria-current={i === current ? "step" : undefined}
                className={`rounded-full px-3 py-1 font-medium ${
                  i < current
                    ? "bg-brand/10 text-brand"
                    : i === current
                      ? "bg-brand text-brand-foreground"
                      : "bg-muted text-muted-foreground"
                }`}
              >
                {i < current ? "✓ " : ""}
                {label}
              </span>
              {i < STEPS.length - 1 ? <span aria-hidden className="text-muted-foreground">→</span> : null}
            </li>
          ))}
        </ol>
      ) : null}

      {contract.status === "REJECTED" ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 dark:border-rose-900 dark:bg-rose-950/40">
          <p className="flex items-center gap-2 text-sm font-semibold text-rose-700 dark:text-rose-300">
            <XCircle className="size-4 shrink-0" aria-hidden />
            Teklif reddedildi
          </p>
          {contract.rejection_reason ? (
            <p className="mt-2 text-sm leading-relaxed text-rose-600 dark:text-rose-400">{contract.rejection_reason}</p>
          ) : null}
        </div>
      ) : null}

      {contract.status === "REVISION_REQUESTED" ? (
        <div className="rounded-2xl border border-orange-200 bg-orange-50 p-5 dark:border-orange-900 dark:bg-orange-950/40">
          <p className="flex items-center gap-2 text-sm font-semibold text-orange-700 dark:text-orange-300">
            <PencilLine className="size-4 shrink-0" aria-hidden />
            {side === "client" ? "Teklifte değişiklik istedin" : "Müşteri teklifte değişiklik istedi"}
          </p>
          {contract.revision_note ? (
            <p className="mt-2 text-sm leading-relaxed text-orange-600 dark:text-orange-400">{contract.revision_note}</p>
          ) : null}
        </div>
      ) : null}

      {editable ? (
        <div>
          <Link
            href={`/contracts/${contract.id}/duzenle` as Route}
            className="inline-flex items-center rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-brand-foreground hover:bg-brand/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            Teklifi düzenle
          </Link>
        </div>
      ) : null}

      <div className="grid items-start gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="flex flex-col gap-6">
          <Panel title="Teklif">
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/80">{contract.scope_of_work}</p>
            <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
              <div>
                <dt className="text-xs text-muted-foreground">Toplam fiyat</dt>
                <dd className="tnum mt-0.5 text-base font-semibold text-foreground">
                  <Money kurus={contract.project_amount_kurus} />
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Teslim tarihi</dt>
                <dd className="tnum mt-0.5 text-sm text-foreground">{contract.due_date ?? "Belirtilmedi"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Dahil revizyon</dt>
                <dd className="tnum mt-0.5 text-sm text-foreground">{contract.revisions_included ?? 0}</dd>
              </div>
            </dl>
            {contract.payment_note ? (
              <div className="mt-5">
                <p className="text-xs text-muted-foreground">Ödeme notu</p>
                <p className="mt-0.5 whitespace-pre-wrap text-sm text-foreground">{contract.payment_note}</p>
              </div>
            ) : null}
            <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
              Ödeme aranızda, platform dışında yapılır. Lancerix ödemeye taraf değildir ve işlemden ücret almaz.
            </p>
            <Link
              href={`/contracts/${contract.id}/record` as Route}
              className="mt-3 inline-flex text-sm font-medium text-brand hover:underline"
            >
              Sözleşme metni ve PDF &rarr;
            </Link>
          </Panel>

          <div id="mesajlar">
            <Panel title="Mesajlar">
              <MessageThread
                contractId={contract.id}
                messages={messages.filter((m) => !m.phase_id)}
                readOnly={side === "observer"}
              />
            </Panel>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          {signed ? (
            <Panel title="Revizyon hakları">
              <RevisionRights
                contractId={contract.id}
                included={contract.revisions_included ?? 0}
                used={contract.revisions_used}
                side={side}
              />
            </Panel>
          ) : null}

          {(openForSignature || signed) && side === "observer" ? (
            <Panel title="İmzalar">
              <ul className="flex flex-col gap-1.5 text-sm text-foreground">
                <li>
                  Freelancer:{" "}
                  {contract.signatures.some((s) => s.party === "FREELANCER") ? "imzaladı" : "imzalamadı"}
                </li>
                <li>
                  İşveren:{" "}
                  {contract.signatures.some((s) => s.party === "CLIENT") ? "imzaladı" : "imzalamadı"}
                </li>
              </ul>
            </Panel>
          ) : null}

          {(openForSignature || signed) && side !== "observer" ? (
            <Panel title="İmzalar">
              <SignContract
                contractId={contract.id}
                alreadySigned={contract.signatures.some((s) => s.signer_id === userId)}
                otherPartySigned={contract.signatures.some((s) => s.signer_id !== userId)}
                offerVersion={contract.offer_version}
              />
            </Panel>
          ) : null}

          {side === "client" && openForSignature ? (
            <Panel title="Teklife cevap ver">
              <ContractActions contractId={contract.id} variant="offer" />
            </Panel>
          ) : null}
        </div>
      </div>
    </>
  );
}
