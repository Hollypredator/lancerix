import Link from "next/link";

import { PageHeading } from "@/components/page-shell";
import { requireRole } from "@/lib/auth/session";
import { formatKurus } from "@/lib/escrow/money";
import { createClient } from "@/lib/supabase/server";

import { boostListing, setListingStatus } from "./actions";
import { ListingForm } from "./listing-form";

const STATUS_LABEL = { DRAFT: "Taslak", PUBLISHED: "Yayında", PAUSED: "Durduruldu" } as const;

const BOOST_NOTICE: Record<string, string> = {
  ok: "Ödeme alındı. İlanın birkaç dakika içinde öne çıkanlarda görünür.",
  full: "Bu kategoride öne çıkan slotları şu an dolu. Süresi bitince tekrar dene.",
  error: "Öne çıkarma başlatılamadı. Biraz sonra tekrar dene.",
  mock: "Test ortamı: ödeme ürünü tanımlı değil, ödeme yapılmadı.",
};

export default async function FreelancerListingsPage({
  searchParams,
}: {
  searchParams: Promise<{ boost?: string }>;
}) {
  const { boost } = await searchParams;
  const notice = boost ? BOOST_NOTICE[boost] : undefined;
  const session = await requireRole("FREELANCER");
  const supabase = await createClient();
  const { data: listings } = await supabase
    .from("service_listings")
    .select("id, title, price_kurus, delivery_days, status, featured_until")
    .eq("freelancer_id", session.userId)
    .order("created_at", { ascending: false });

  return (
    <div className="flex flex-col gap-8">
      <PageHeading
        title="İlanlarım"
        subtitle="Sabit kapsamlı hizmetlerini ilan olarak aç. Müşteri teklif istediğinde sözleşme bu paketten hazırlanır."
      />

      {notice ? (
        <p className="rounded-xl border border-border bg-muted/40 p-3 text-sm">{notice}</p>
      ) : null}

      {(listings ?? []).length > 0 ? (
        <ul className="flex flex-col gap-3">
          {(listings ?? []).map((l) => (
            <li
              key={l.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4"
            >
              <div>
                <div className="font-semibold">{l.title}</div>
                <div className="text-xs text-muted-foreground">
                  {formatKurus(Number(l.price_kurus))} · {l.delivery_days} gün · {STATUS_LABEL[l.status]}
                  {l.featured_until && new Date(l.featured_until) > new Date()
                    ? ` · Öne çıkan: ${new Date(l.featured_until).toLocaleDateString("tr-TR")} tarihine kadar`
                    : ""}
                </div>
              </div>
              <div className="flex items-center gap-3 text-xs font-semibold">
                {l.status === "PUBLISHED" ? (
                  <Link href={`/ilanlar/${l.id}`} className="text-brand">
                    Görüntüle
                  </Link>
                ) : null}
                {l.status === "PUBLISHED" ? (
                  <form action={boostListing}>
                    <input type="hidden" name="id" value={l.id} />
                    <button type="submit" className="text-brand underline underline-offset-4">
                      {l.featured_until && new Date(l.featured_until) > new Date()
                        ? "Süreyi uzat (7 gün)"
                        : "Öne çıkar (7 gün)"}
                    </button>
                  </form>
                ) : null}
                <form action={setListingStatus}>
                  <input type="hidden" name="id" value={l.id} />
                  <input
                    type="hidden"
                    name="status"
                    value={l.status === "PUBLISHED" ? "PAUSED" : "PUBLISHED"}
                  />
                  <button type="submit" className="text-brand underline underline-offset-4">
                    {l.status === "PUBLISHED" ? "Durdur" : "Yayınla"}
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      <section>
        <h2 className="mb-4 text-lg font-semibold">Yeni ilan</h2>
        <ListingForm />
      </section>
    </div>
  );
}
