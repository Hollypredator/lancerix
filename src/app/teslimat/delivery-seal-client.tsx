"use client";

import { useState } from "react";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  ArrowRight,
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Globe,
  FileCode,
  FileText,
  Loader2,
  Sparkles,
  Scale,
  Check,
} from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { sealDeliveryAction } from "./actions";

const DEFAULT_CRITERIA = [
  "PayTR / Stripe ve Kredi Kartı test ödemesi başarıyla tamamlanıyor",
  "Mobil Safari ve Chrome üzerinde responsive tasarım hatası yok",
  "Kullanıcı kayıt ve parola sıfırlama e-posta bildirimleri çalışıyor",
];

export function DeliverySealClient({
  locale = "tr",
}: Readonly<{
  locale?: "tr" | "en";
}>) {
  const router = useRouter();

  const [projectName, setProjectName] = useState("");
  const [targetUrl, setTargetUrl] = useState("");
  const [gitCommit, setGitCommit] = useState("");
  const [criteria, setCriteria] = useState<string[]>(DEFAULT_CRITERIA);
  const [newCriterion, setNewCriterion] = useState("");

  const [loading, setLoading] = useState(false);
  const [stepText, setStepText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleAddCriterion = () => {
    if (!newCriterion.trim()) return;
    if (criteria.length >= 10) return;
    setCriteria([...criteria, newCriterion.trim()]);
    setNewCriterion("");
  };

  const handleRemoveCriterion = (index: number) => {
    if (criteria.length <= 1) return;
    setCriteria(criteria.filter((_, i) => i !== index));
  };

  const handleUpdateCriterion = (index: number, value: string) => {
    const updated = [...criteria];
    updated[index] = value;
    setCriteria(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!projectName.trim() || projectName.length < 3) {
      setError("Lütfen geçerli bir proje veya hakediş başlığı girin (en az 3 karakter).");
      return;
    }

    if (!targetUrl.trim() || !targetUrl.startsWith("http")) {
      setError("Lütfen geçerli bir Staging / Canlı URL giriniz (http:// veya https:// ile başlamalıdır).");
      return;
    }

    const validCriteria = criteria.map((c) => c.trim()).filter(Boolean);
    if (validCriteria.length === 0) {
      setError("En az 1 adet teslimat kabul kriteri girmelisiniz.");
      return;
    }

    setLoading(true);
    setStepText("SSRF ve ağ güvenlik denetimi yapılıyor...");

    try {
      const stepTimer1 = setTimeout(() => {
        setStepText("Hedef staging sunucusuna bağlanılıyor (HTTP 200 & SSL)...");
      }, 1500);

      const stepTimer2 = setTimeout(() => {
        setStepText("DOM snapshot ve kriptografik SHA-256 damgası oluşturuluyor...");
      }, 3500);

      const result = await sealDeliveryAction({
        projectName: projectName.trim(),
        targetUrl: targetUrl.trim(),
        criteria: validCriteria,
        gitCommit: gitCommit.trim() || null,
      });

      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);

      if (!result.success) {
        setError(result.error);
        setLoading(false);
        return;
      }

      setStepText("Mühürleme tamamlandı! Doğrulama sayfasına yönlendiriliyorsunuz...");
      router.push(`/verify/${result.accessToken}` as Route);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Beklenmeyen bir hata oluştu.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-between selection:bg-brand/15 selection:text-brand relative">
      {/* Ambient Mesh Gradient */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="from-brand/10 absolute -top-32 left-1/4 size-[36rem] rounded-full bg-gradient-to-br to-transparent blur-3xl" />
        <div className="absolute top-1/3 right-1/4 size-[30rem] rounded-full bg-gradient-to-br from-emerald-500/10 to-transparent blur-3xl" />
      </div>

      <SiteHeader locale={locale} />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          {/* Hero Section */}
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand/10 border border-brand/20 text-brand text-xs font-semibold mb-4">
              <ShieldCheck className="w-4 h-4" />
              ProofGuard™ Tek Taraflı Teslimat Mührü
            </div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-foreground mb-4">
              Müşterinin &ldquo;Beğenmedim, Çalışmıyor&rdquo; Bahanelerine Son Verin
            </h1>
            <p className="text-muted-foreground text-base sm:text-lg leading-relaxed">
              Staging URL&apos;inizi ve kabul kriterlerinizi 60 saniyede tarafsız üçüncü taraf motorumuzla mühürleyin.
              Zaman damgalı SHA-256 adli kanıtı ve 7 günlük TBK 477 yasal itiraz geri sayımını başlatın.
            </p>
          </div>

          {/* Pricing & Monetization Options (3 Pillars) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
            {/* Pillar 1: Free Staging Check */}
            <div className="bg-card border border-border rounded-2xl p-5 flex flex-col justify-between shadow-sm">
              <div>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                  Temel Seviye
                </span>
                <h3 className="font-display text-lg font-bold text-foreground mt-2">
                  Canlı Staging Taraması
                </h3>
                <div className="mt-2 text-2xl font-extrabold text-foreground">
                  0 ₺
                  <span className="text-xs font-normal text-muted-foreground ml-1">/ ücretsiz</span>
                </div>
                <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                  Sunucunuzun çalıştığını (HTTP 200, TLS 1.3 ve yanıt süresi) anında canlı test edin ve kriter taslağınızı oluşturun.
                </p>
                <ul className="mt-4 space-y-2 text-xs text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>Canlı HTTP 200 & SSL Testi</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>Kabul Kriterleri Belirleme</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>Üyelik Gerekmez</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Pillar 2: Paid Seal (Highlighted) */}
            <div className="bg-card border-2 border-brand rounded-2xl p-5 flex flex-col justify-between shadow-md relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-brand text-brand-foreground text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
                En Popüler
              </div>
              <div>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-brand/10 text-brand border border-brand/20">
                  Resmi Delil Paketi
                </span>
                <h3 className="font-display text-lg font-bold text-foreground mt-2">
                  Adli Teslimat Mührü & PDF
                </h3>
                <div className="mt-2 text-2xl font-extrabold text-brand">
                  349 ₺
                  <span className="text-xs font-normal text-muted-foreground ml-1">($29 / tek seferlik)</span>
                </div>
                <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                  TBK 477 7 günlük itiraz saati, HMK 193 uyumlu resmi adli bilirkişi raporu ve QR kodlu doğrulama sayfası.
                </p>
                <ul className="mt-4 space-y-2 text-xs text-foreground">
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-brand shrink-0" />
                    <strong>SHA-256 Kriptografik Damgası</strong>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-brand shrink-0" />
                    <strong>7 Günlük TBK 477 İtiraz Saati</strong>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-brand shrink-0" />
                    <span>Resmi Kaşeli Bilirkişi Raporu (PDF)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-brand shrink-0" />
                    <span>Müşteri Teslimat Metni Şablonu</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Pillar 3: Escrow Upgrade */}
            <div className="bg-card border border-border rounded-2xl p-5 flex flex-col justify-between shadow-sm">
              <div>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                  En Güvenli Yol
                </span>
                <h3 className="font-display text-lg font-bold text-foreground mt-2">
                  Lancerix Escrow Sözleşmesi
                </h3>
                <div className="mt-2 text-2xl font-extrabold text-emerald-600">
                  ÜCRETSİZ
                  <span className="text-xs font-normal text-muted-foreground ml-1">(%5 komisyon)</span>
                </div>
                <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                  İş başında parayı güvenli emanete alın. Teslimat mührü ve tahkim kalkanı sözleşmenize ücretsiz dahil olsun.
                </p>
                <ul className="mt-4 space-y-2 text-xs text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>Peşin Emanet (Escrow) Koruması</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>ProofGuard Mührü Ücretsiz Dahil</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>Bağlayıcı Çift Taraflı Tahkim</span>
                  </li>
                </ul>
              </div>
              <div className="mt-4 pt-4 border-t border-border">
                <Link
                  href="/register"
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold text-emerald-600 bg-emerald-500/10 hover:bg-emerald-500/20 rounded-xl transition"
                >
                  <span>Sözleşme Aç (%0 Peşinat Riski)</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>

          {/* Form Container */}
          <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 backdrop-blur-sm shadow-sm relative overflow-hidden">
            <div className="flex items-center justify-between pb-6 mb-6 border-b border-border">
              <div>
                <h2 className="font-display text-xl font-bold text-foreground">
                  Teslimat Mühürleme Sihirbazı
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Bilgilerinizi girin; motorumuz canlı sunucunuzu tarayıp SHA-256 damgalı teslimat dosyanızı oluştursun.
                </p>
              </div>
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand/10 text-brand text-xs font-medium">
                <Sparkles className="w-3.5 h-3.5" />
                60 Saniyede Hazır
              </span>
            </div>

            {error && (
              <div className="mb-6 p-4 rounded-xl bg-destructive/10 border border-destructive/20 flex items-start gap-3 text-destructive text-sm">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Mühürleme Başarısız</p>
                  <p className="text-xs opacity-90 mt-0.5">{error}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Project / Milestone Name */}
              <div>
                <label htmlFor="projectName" className="block text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-brand" />
                  Proje veya Hakediş Adı <span className="text-destructive">*</span>
                </label>
                <input
                  id="projectName"
                  type="text"
                  required
                  disabled={loading}
                  placeholder="Örn: E-Ticaret Sepet, Ödeme ve BizimHesap API Entegrasyonu"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand transition"
                />
                <p className="text-xs text-muted-foreground mt-1.5">
                  Upwork/Bionluk sözleşmesinde veya müşterinizle yazıştığınız hakediş başlığı.
                </p>
              </div>

              {/* Target Staging URL */}
              <div>
                <label htmlFor="targetUrl" className="block text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                  <Globe className="w-4 h-4 text-emerald-500" />
                  Canlı / Staging URL <span className="text-destructive">*</span>
                </label>
                <input
                  id="targetUrl"
                  type="url"
                  required
                  disabled={loading}
                  placeholder="https://staging.musteri-app.vercel.app veya https://demo.siteniz.com"
                  value={targetUrl}
                  onChange={(e) => setTargetUrl(e.target.value)}
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand transition font-mono"
                />
                <p className="text-xs text-muted-foreground mt-1.5">
                  Müşterinin test edebileceği çalışan canlı adres. Motorumuz HTTP 200 durumunu ve yanıt başlıklarını doğrulayacaktır.
                </p>
              </div>

              {/* Acceptance Criteria */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-foreground flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-amber-500" />
                    Kabul Kriterleri (Müşterinin Onaylaması Gerekenler) <span className="text-destructive">*</span>
                  </label>
                  <span className="text-xs text-muted-foreground font-mono">{criteria.length} / 10 Madde</span>
                </div>
                <p className="text-xs text-muted-foreground mb-3">
                  Bu maddeler kriptografik hash&apos;e dahil edilir. Müşteri daha sonra teslimat kapsamı dışındaki keyfi eklemeleri bahane edemez.
                </p>

                <div className="space-y-2.5">
                  {criteria.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="text-xs font-mono text-muted-foreground w-5 text-right">{idx + 1}.</span>
                      <input
                        type="text"
                        disabled={loading}
                        value={item}
                        onChange={(e) => handleUpdateCriterion(idx, e.target.value)}
                        className="flex-1 bg-background border border-border rounded-xl px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand transition"
                        placeholder={`Kriter #${idx + 1}`}
                      />
                      {criteria.length > 1 && (
                        <button
                          type="button"
                          disabled={loading}
                          onClick={() => handleRemoveCriterion(idx)}
                          className="p-2 text-muted-foreground hover:text-destructive hover:bg-muted rounded-lg transition cursor-pointer"
                          title="Kriteri Sil"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}

                  {criteria.length < 10 && (
                    <div className="flex items-center gap-2 pt-2">
                      <input
                        type="text"
                        disabled={loading}
                        value={newCriterion}
                        onChange={(e) => setNewCriterion(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddCriterion();
                          }
                        }}
                        placeholder="Yeni kabul kriteri ekleyin (örn: PostgreSQL veritabanı migrasyonları tamamlandı)..."
                        className="flex-1 bg-background/50 border border-dashed border-border rounded-xl px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-brand transition"
                      />
                      <button
                        type="button"
                        disabled={loading || !newCriterion.trim()}
                        onClick={handleAddCriterion}
                        className="inline-flex items-center gap-1 px-3 py-2 bg-muted hover:bg-muted/80 text-foreground text-xs font-medium rounded-xl transition disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Ekle
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Optional Git Commit / Version */}
              <div>
                <label htmlFor="gitCommit" className="block text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                  <FileCode className="w-4 h-4 text-purple-500" />
                  Git Commit Hash veya Sürüm Etiketi <span className="text-muted-foreground text-xs font-normal">(İsteğe Bağlı)</span>
                </label>
                <input
                  id="gitCommit"
                  type="text"
                  disabled={loading}
                  placeholder="Örn: 9a3f21b veya v1.2.0-milestone-release"
                  value={gitCommit}
                  onChange={(e) => setGitCommit(e.target.value)}
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand transition font-mono"
                />
                <p className="text-xs text-muted-foreground mt-1.5">
                  Teslim ettiğiniz kod tabanının exact commit hash&apos;i. Kodun sonradan değiştirilmediğini ispatlar.
                </p>
              </div>

              {/* Submit CTA */}
              <div className="pt-4 border-t border-border">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-brand text-brand-foreground hover:opacity-95 font-semibold py-4 px-6 rounded-xl shadow-lg shadow-brand/20 flex items-center justify-center gap-3 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed group cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin text-brand-foreground" />
                      <span className="text-sm font-medium">{stepText || "Teslimat taranıyor ve mühürleniyor..."}</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-5 h-5 group-hover:scale-110 transition-transform" />
                      <span>Teslimatı Mühürle ve Doğrulama Dosyasını Oluştur</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
                <p className="text-center text-xs text-muted-foreground mt-3">
                  Kayıt oluşturulduğunda teslimat linki, SHA-256 damgası ve müşterinize göndereceğiniz resmi bildirim metni anında üretilir.
                </p>
              </div>
            </form>
          </div>

          {/* Founder Context & Trust Rationale */}
          <div className="mt-12 bg-muted/40 border border-border rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand">
                <Scale className="w-4 h-4" />
                Neden Bu Mühür Hayati Öneme Sahip?
              </div>
              <h3 className="font-display text-lg font-bold text-foreground">
                85.000 TL&apos;lik Gerçek Kurucu Uyuşmazlığından Doğan Güvence
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Lancerix, kurucumuzun harici çalıştığı dönemde 66,5 saatlik kodlama mesaisinin ödeme günü &ldquo;çalışma yetersiz&rdquo; denilerek haksız feshedilmesi ve borcun inkâr edilmesi yangınından doğdu. ProofGuard teslimat mührü, emeğinizin tek taraflı silinmesini önleyen en ucuz ve en güçlü hukuki kalkandır.
              </p>
            </div>
            <Link
              href="/vaka/85k-kuyumculuk-tahkim"
              className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-border bg-card hover:bg-muted text-foreground text-xs font-semibold transition"
            >
              <span>85K Emsal Kararı İncele</span>
              <ArrowRight className="w-3.5 h-3.5 text-brand" />
            </Link>
          </div>

          {/* Legal Footer Note */}
          <div className="mt-6 p-4 rounded-xl bg-card border border-border text-xs text-muted-foreground flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span>
              ⚖️ <strong>TBK 477 Hükmü:</strong> Eser teslim edildiğinde iş sahibi makul süre (7 gün) içinde ayıpları bildirmekle yükümlüdür; aksi halde eser zımnen kabul edilmiş sayılır.
            </span>
            <Link href="/rehber/freelance-teslim-ve-kabul" className="text-brand font-medium hover:underline shrink-0">
              Yasal Rehberi Oku →
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter locale={locale} />
    </div>
  );
}
