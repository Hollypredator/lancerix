import type { Route } from "next";
import Link from "next/link";
import { CheckCircle2, Download } from "lucide-react";

import { PageHeading, Panel } from "@/components/page-shell";
import type { Signature } from "@/lib/data/contracts";

const when = (value: string) => value.slice(0, 16).replace("T", " ");

const PARTY: Record<string, string> = {
  FREELANCER: "Hizmeti veren",
  CLIENT: "Hizmeti alan",
};

/**
 * The record of an AGREEMENT: the signed text, its PDF and who signed when.
 * Deliberately plain: Lancerix only keeps the record of a contract the two
 * parties made between themselves, so this page makes no legal, expert or
 * arbitration claims (the older delivery-seal record page does; it is not
 * used for AGREEMENT).
 */
export function AgreementRecord({
  contractId,
  reference,
  title,
  document,
  currentHash,
  signatures,
}: Readonly<{
  contractId: string;
  reference: string;
  title: string;
  document: string;
  currentHash: string;
  signatures: Signature[];
}>) {
  return (
    <>
      <PageHeading
        title="Sözleşme metni"
        subtitle={`${reference} · ${title}`}
        action={
          <Link
            href={`/contracts/${contractId}` as Route}
            className="inline-flex items-center rounded-lg border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted"
          >
            Sözleşmeye dön
          </Link>
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Panel
          title="İmzalanan metin"
          action={
            <a
              href={`/api/contracts/${contractId}/pdf`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted active:scale-[0.98]"
            >
              <Download className="size-3.5" aria-hidden />
              PDF indir
            </a>
          }
        >
          <pre className="max-h-[36rem] overflow-auto rounded-xl bg-muted/40 p-4 text-xs leading-relaxed whitespace-pre-wrap text-foreground">
            {document}
          </pre>
          <p className="tnum mt-3 font-mono text-[0.7rem] break-all text-muted-foreground">
            Metin özeti (sha256): {currentHash}
          </p>
        </Panel>

        <Panel title="İmzalar">
          {signatures.length === 0 ? (
            <p className="text-sm text-muted-foreground">Henüz imzalanmadı.</p>
          ) : (
            <ul className="flex flex-col gap-4">
              {signatures.map((s) => (
                <li key={s.id} className="flex flex-col gap-1">
                  <span className="text-sm font-medium text-foreground">{PARTY[s.party] ?? s.party}</span>
                  <span className="tnum text-xs text-muted-foreground">{when(s.signed_at)}</span>
                  {s.document_sha256 === currentHash ? (
                    <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="size-3.5" aria-hidden />
                      İmzalanan metinle aynı
                    </span>
                  ) : (
                    <span className="text-xs text-amber-700 dark:text-amber-400">
                      Metin bu imzadan sonra değişti
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
            Lancerix bu sözleşmenin tarafı değildir; imzaları ve metnin özetini kayıt altında tutar.
          </p>
        </Panel>
      </div>
    </>
  );
}
