import type { Route } from "next";
import Link from "next/link";
import { ExternalLink, ShieldCheck, Scale, AlertTriangle, CheckCircle2 } from "lucide-react";

import { EmptyState, PageHeading, Row, Rows } from "@/components/page-shell";
import { requireRole } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata = {
  title: "Adli Teslimat Mühürleri | Lancerix Yönetim",
};

export default async function AdminSealsPage() {
  await requireRole("ADMIN");

  let seals: Array<{
    id: string;
    access_token: string;
    project_name: string;
    target_url: string;
    document_sha256: string;
    status: string;
    expires_at: string;
    created_at: string;
    criteria: unknown;
  }> = [];

  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("delivery_seals")
      .select("id, access_token, project_name, target_url, document_sha256, status, expires_at, created_at, criteria")
      .order("created_at", { ascending: false })
      .limit(50);
    seals = (data ?? []) as typeof seals;
  } catch {
    seals = [];
  }

  const statusBadge = (status: string) => {
    switch (status) {
      case "SEALED":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
            <ShieldCheck className="size-3" />
            Mühürlü (İncelemede)
          </span>
        );
      case "TACITLY_ACCEPTED":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
            <CheckCircle2 className="size-3" />
            TBK 477 Zımni Kabul
          </span>
        );
      case "DISPUTED":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
            <AlertTriangle className="size-3" />
            İtiraz Bildirildi
          </span>
        );
      default:
        return (
          <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
            {status}
          </span>
        );
    }
  };

  return (
    <>
      <PageHeading
        title="Adli Teslimat Mühürleri"
        subtitle="Tek taraflı oluşturulan SHA-256 zaman damgalı teslimat mühürleri, TBK 477 inceleme sayaçları ve kamu doğrulama kayıtları."
      />

      {seals.length === 0 ? (
        <EmptyState
          title="Kayıtlı teslimat mührü bulunmuyor"
          description="Kullanıcılar /teslimat sihirbazını kullanarak staging bağlantılarını ve kabul kriterlerini mühürlediğinde kayıtlar burada listelenir."
        />
      ) : (
        <Rows>
          {seals.map((seal) => {
            const criteriaCount = Array.isArray(seal.criteria) ? seal.criteria.length : 0;
            const verifyPath = `/verify/${seal.access_token}` as Route;

            return (
              <Row key={seal.id}>
                <div className="flex flex-col gap-3">
                  <div className="grid gap-2 sm:grid-cols-[1fr_auto] sm:items-start">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                          {seal.project_name}
                        </p>
                        {statusBadge(seal.status)}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                        <span>Hedef: <a href={seal.target_url} target="_blank" rel="noopener noreferrer" className="font-mono text-brand hover:underline">{seal.target_url}</a></span>
                        <span>{criteriaCount} Kriter</span>
                        <span>Tarih: {seal.created_at.slice(0, 16).replace("T", " ")}</span>
                        <span>Bitiş: {seal.expires_at.slice(0, 10)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Link
                        href={verifyPath}
                        target="_blank"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 shadow-sm transition hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                      >
                        <Scale className="size-3.5 text-brand" />
                        <span>Doğrulama Portalı</span>
                        <ExternalLink className="size-3 text-zinc-400" />
                      </Link>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 font-mono text-[11px] text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-900/60 p-2 rounded-lg border border-zinc-200/60 dark:border-zinc-800/60">
                    <span className="font-semibold text-zinc-600 dark:text-zinc-300">SHA-256 Mühür:</span>
                    <span className="truncate">{seal.document_sha256}</span>
                  </div>
                </div>
              </Row>
            );
          })}
        </Rows>
      )}
    </>
  );
}
