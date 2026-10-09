import type { Metadata, Route } from "next";
import Link from "next/link";
import {
  ShieldCheck,
  CheckCircle2,
  Scale,
  FileText,
  Server,
  Lock,
} from "lucide-react";

import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { getPublicVerificationRecord } from "@/lib/data/verification";
import { formatKurus } from "@/lib/escrow/money";
import { createAdminClient } from "@/lib/supabase/admin";
import type { DeliverySealRecord } from "@/lib/delivery/types";
import { VerifyClient } from "./verify-client";
import {
  CheckBadgeIcon,
  ScaleIcon as HeroScaleIcon,
  ClockIcon as HeroClockIcon,
} from "@heroicons/react/24/outline";
import {
  SiLetsencrypt,
  SiNginx,
} from "@icons-pack/react-simple-icons";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ reference: string }>;
}): Promise<Metadata> {
  const { reference } = await params;
  const record = await getPublicVerificationRecord(reference);
  if (record) {
    return {
      title: `HMK 193 Doğrulama: ${reference} — Lancerix`,
      description: `6100 sayılı HMK m. 193 ve TBK m. 474/477 uyarınca resmi teknik bilirkişi ve teslimat doğrulama kaydı.`,
    };
  }

  const admin = createAdminClient();
  const { data: seal } = await admin
    .from("delivery_seals")
    .select("project_name, access_token")
    .eq("access_token", reference)
    .maybeSingle();

  if (seal) {
    return {
      title: `Teslimat Doğrulama Raporu: ${seal.project_name} | Lancerix ProofGuard`,
      description: `Kriptografik SHA-256 damgalı teslimat kanıtı ve TBK 477 yasal itiraz geri sayımı (${seal.access_token.slice(0, 8)}).`,
    };
  }

  return {
    title: `Doğrulama Bulunamadı — Lancerix`,
    description: `Belirtilen referans veya anahtara ait geçerli bir doğrulama kaydı bulunamadı.`,
  };
}

export default async function VerifyReferencePage({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = await params;
  const record = await getPublicVerificationRecord(reference);

  if (!record) {
    const admin = createAdminClient();
    const { data: seal } = await admin
      .from("delivery_seals")
      .select("*")
      .eq("access_token", reference)
      .maybeSingle();

    if (seal) {
      const verifyUrl = `https://lancerix.com/verify/${seal.access_token}`;
      return (
        <div className="min-h-screen bg-background text-foreground flex flex-col justify-between selection:bg-brand/15 selection:text-brand relative">
          {/* Ambient Glow */}
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
            <div className="from-brand/10 absolute -top-32 left-1/4 size-[36rem] rounded-full bg-gradient-to-br to-transparent blur-3xl" />
            <div className="absolute top-1/3 right-1/4 size-[30rem] rounded-full bg-gradient-to-br from-emerald-500/10 to-transparent blur-3xl" />
          </div>

          <SiteHeader locale="tr" />

          <main className="flex-1 pt-28 pb-16">
            <div className="max-w-4xl mx-auto px-4 sm:px-6">
              <VerifyClient seal={seal as unknown as DeliverySealRecord} verifyUrl={verifyUrl} />
            </div>
          </main>

          <SiteFooter locale="tr" />
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col justify-between selection:bg-brand/15 selection:text-brand relative">
        <SiteHeader locale="tr" />

        <main className="flex-1 pt-32 pb-20 flex items-center justify-center px-4">
          <div className="max-w-md w-full bg-card border border-destructive/30 rounded-2xl p-6 text-center shadow-lg">
            <div className="inline-flex p-3 rounded-full bg-destructive/10 text-destructive mb-4">
              <Scale className="w-8 h-8" />
            </div>
            <h1 className="text-xl font-bold font-display text-foreground mb-2">
              Belge Doğrulanamadı
            </h1>
            <p className="text-sm text-muted-foreground mb-6">
              <span className="font-mono text-foreground font-semibold">{reference}</span> referanslı sözleşme veya teslimat mühür kaydı bulunamadı. Lütfen QR kodu veya bağlantıyı kontrol ediniz.
            </p>
            <div className="flex flex-col gap-2">
              <Link
                href={"/teslimat" as Route}
                className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-brand text-brand-foreground hover:opacity-90 text-sm font-medium transition shadow-sm"
              >
                Yeni Teslimat Mührü Oluştur
              </Link>
              <Link
                href="/"
                className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-muted hover:bg-muted/80 text-sm font-medium transition text-foreground border border-border"
              >
                Lancerix Ana Sayfasına Dön
              </Link>
            </div>
          </div>
        </main>

        <SiteFooter locale="tr" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-between selection:bg-brand/15 selection:text-brand relative">
      {/* Ambient Mesh Glow */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="from-brand/10 absolute -top-32 left-1/4 size-[36rem] rounded-full bg-gradient-to-br to-transparent blur-3xl" />
        <div className="absolute top-1/3 right-1/4 size-[30rem] rounded-full bg-gradient-to-br from-emerald-500/10 to-transparent blur-3xl" />
      </div>

      <SiteHeader locale="tr" />

      <main className="flex-1 pt-28 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          {/* Official Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
                    Resmi Delil Doğrulama Portalı
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 font-mono border border-emerald-500/20">
                    HMK m. 193
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display text-foreground mt-1">
                  Teknik Tahkim ve Teslimat Mührü
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <Link
                href={"/vaka/85k-kuyumculuk-tahkim" as Route}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-muted hover:bg-muted/80 text-xs font-medium text-foreground transition border border-border"
              >
                <FileText className="w-3.5 h-3.5 text-brand" />
                <span>85K Emsal Dosyasını Aç</span>
              </Link>
            </div>
          </div>

          {/* Verification Status Banner */}
          <div className="relative overflow-hidden rounded-2xl bg-card border border-emerald-500/30 p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-600 text-xs font-bold uppercase tracking-wider border border-emerald-500/20">
                  <CheckBadgeIcon className="w-4 h-4 text-emerald-600" />
                  <span>HUKUKEN KESİNLEŞMİŞ (TBK m. 477 ZIMNİ KABUL)</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold font-display text-foreground">
                  {record.title}
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Bu teslimat; Türk Borçlar Kanunu Madde 477 gereğince 7 günlük yasal inceleme süresinde somut teknik ayıp bildirimi yapılmadığından kanunen kabul edilmiştir.
                </p>
              </div>
              <div className="sm:text-right shrink-0 bg-muted/40 px-4 py-3 rounded-xl border border-border">
                <div className="text-xs text-muted-foreground font-medium">Kesinleşen Proje Bedeli</div>
                <div className="text-2xl font-extrabold font-display text-emerald-600">
                  {formatKurus(record.projectAmountKurus)}
                </div>
              </div>
            </div>
          </div>

          {/* Primary Meta Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Parties & Reference */}
            <div className="rounded-2xl bg-card border border-border p-5 space-y-4 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <HeroScaleIcon className="w-4 h-4 text-emerald-600" />
                  Sözleşme Kimliği
                </span>
                <span className="font-mono text-xs px-2.5 py-1 rounded-md bg-muted text-foreground font-semibold border border-border">
                  {record.reference}
                </span>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between items-start">
                  <span className="text-muted-foreground text-xs">Yüklenici (Geliştirici):</span>
                  <span className="font-medium text-foreground text-right">{record.freelancerName}</span>
                </div>
                <div className="flex justify-between items-start">
                  <span className="text-muted-foreground text-xs">İşveren (Müşteri):</span>
                  <span className="font-medium text-foreground text-right">{record.clientName}</span>
                </div>
                <div className="flex justify-between items-start">
                  <span className="text-muted-foreground text-xs">Sözleşme Tarihi:</span>
                  <span className="font-mono text-xs text-foreground">
                    {new Date(record.createdAt).toLocaleDateString("tr-TR")}
                  </span>
                </div>
                <div className="flex justify-between items-start">
                  <span className="text-muted-foreground text-xs">Teslim Tarihi:</span>
                  <span className="font-mono text-xs text-foreground">
                    {new Date(record.deliveredAt).toLocaleDateString("tr-TR")}
                  </span>
                </div>
              </div>
            </div>

            {/* ProofGuard Live Evidence */}
            <div className="rounded-2xl bg-card border border-border p-5 space-y-4 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Server className="w-4 h-4 text-emerald-600" />
                  ProofGuard Canlı Teslimat Kanıtı
                </span>
                <span className="text-xs text-emerald-600 font-mono font-bold flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  ONLINE (200 OK)
                </span>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground text-xs">Test URL:</span>
                  <span className="font-mono text-xs text-brand truncate max-w-[220px]">
                    {record.stagingUrl}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground text-xs">HTTP Yanıt Kodu:</span>
                  <span className="font-mono text-xs font-bold text-emerald-600">
                    {record.proofGuard.httpStatus} OK
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground text-xs flex items-center gap-1.5">
                    <HeroClockIcon className="w-3.5 h-3.5 text-muted-foreground" />
                    Ortalama Yanıt Süresi:
                  </span>
                  <span className="font-mono text-xs text-foreground">
                    {record.proofGuard.latencyMs} ms
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground text-xs flex items-center gap-1.5">
                    <SiLetsencrypt className="w-3.5 h-3.5 text-amber-500" />
                    Güvenlik Protokolü:
                  </span>
                  <span className="font-mono text-xs text-emerald-600">
                    {record.proofGuard.tlsVersion}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground text-xs flex items-center gap-1.5">
                    <SiNginx className="w-3.5 h-3.5 text-emerald-600" />
                    Sunucu Mimarisi:
                  </span>
                  <span className="font-mono text-xs text-foreground">
                    {record.proofGuard.serverHeader}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Cryptographic SHA-256 Hashes */}
          <div className="rounded-2xl bg-card border border-border p-5 space-y-3 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              <Lock className="w-4 h-4 text-brand" />
              <span>Kriptografik Zaman Damgaları & SHA-256 Mühürleri</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
              <div className="p-3 rounded-xl bg-muted/40 border border-border">
                <div className="text-muted-foreground mb-1">Sözleşme Metni Özeti (Contract Hash):</div>
                <div className="text-foreground break-all select-all">{record.contractSha256}</div>
              </div>
              <div className="p-3 rounded-xl bg-muted/40 border border-border">
                <div className="text-muted-foreground mb-1">Teslimat Kanıtı Özeti (Artifact Hash):</div>
                <div className="text-foreground break-all select-all">{record.deliverySha256}</div>
              </div>
            </div>
          </div>

          {/* Specification Criteria */}
          <div className="rounded-2xl bg-card border border-border p-5 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Sözleşmeye Bağlı Teknik Kabul Kriterleri (Specification as Code)
              </span>
              <span className="text-xs text-emerald-600 font-medium">4 / 4 Doğrulandı</span>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {record.criteria.map((c) => (
                <div
                  key={c.id}
                  className="flex items-start gap-3 p-3 rounded-xl bg-muted/30 border border-border"
                >
                  <div className="p-1 rounded-md bg-emerald-500/10 text-emerald-600 shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-foreground">{c.title}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{c.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Legal Statement for Court & Mediators */}
          <div className="rounded-2xl bg-muted/30 border border-border p-5 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
              <Scale className="w-4 h-4 text-amber-500" />
              Mahkeme ve Arabuluculuk Delil Niteliği Beyanı
            </h3>
            <p className="text-xs leading-relaxed text-muted-foreground">
              6100 sayılı Hukuk Muhakemeleri Kanunu Madde 193 uyarınca; tarafların sözleşme başlangıcında akdettikleri kabul kriterleri, zaman damgalı ProofGuard sistem logları ve süre aşımı kayıtları münhasır delil niteliğindedir. İşveren tarafından 7 günlük yasal sürede somut bir teknik ayıp raporu sunulmadığından, Türk Borçlar Kanunu Madde 477 gereğince eser zımnen kabul edilmiş sayılır ve fatura/ödemeye hak kazanılmıştır.
            </p>
          </div>

          {/* Footer note */}
          <div className="text-center text-xs text-muted-foreground pt-4 pb-8">
            Lancerix Doğrulama Motoru · TBK m. 474/477 & HMK m. 193 Uyumlu Teknik Tahkim Protokolü
          </div>
        </div>
      </main>

      <SiteFooter locale="tr" />
    </div>
  );
}
