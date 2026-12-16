import { PageHeading } from "@/components/page-shell";
import { isAgencyAccount, requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

import { startPro } from "./actions";

const NOTICE: Record<string, string> = {
  ok: "Ödeme alındı. Pro üyeliğin birkaç dakika içinde aktif olur.",
  already: "Zaten Pro üyesisin.",
  error: "Pro üyelik başlatılamadı. Biraz sonra tekrar dene.",
  mock: "Test ortamı: ödeme ürünü tanımlı değil, ödeme yapılmadı.",
};

const PERKS = [
  "20 referans ya da portföy projesi (ücretsiz pakette 3)",
  "Profilinde ve kartında \"Pro\" rozeti",
  "Pro profiller listede ücretsiz profillerin önünde gösterilir",
];

export default async function FreelancerProPage({
  searchParams,
}: {
  searchParams: Promise<{ pro?: string }>;
}) {
  const { pro } = await searchParams;
  const notice = pro ? NOTICE[pro] : undefined;
  const session = await requireRole("FREELANCER");

  const agency = await isAgencyAccount(session.userId);
  const supabase = await createClient();
  const { data: membership } = await supabase
    .from("freelancer_memberships")
    .select("status, current_period_end")
    .eq("freelancer_id", session.userId)
    .maybeSingle();

  const periodEnd = membership?.current_period_end ? new Date(membership.current_period_end) : null;
  const active =
    membership?.status === "ACTIVE" ||
    (membership?.status === "CANCELED" && periodEnd !== null && periodEnd > new Date());

  return (
    <div className="flex flex-col gap-8">
      <PageHeading
        title={agency ? "Ajans Üyeliği" : "Freelancer Pro"}
        subtitle={
          agency
            ? "Üyelik ücretsiz başlar. Pro ile portföyün büyür ve ajansın vitrinde öne geçer. İş garantisi vermez."
            : "Daha fazla referans, daha görünür profil. İş garantisi vermez; seni müşterilerin önüne daha çok çıkarır."
        }
      />

      {notice ? (
        <p className="rounded-xl border border-border bg-muted/40 p-3 text-sm">{notice}</p>
      ) : null}

      <ul className="flex flex-col gap-2 text-sm">
        {PERKS.map((p) => (
          <li key={p} className="rounded-xl border border-border p-3">
            {p}
          </li>
        ))}
      </ul>

      {active ? (
        <p className="text-sm font-semibold">
          Pro üyesin
          {membership?.status === "CANCELED" && periodEnd
            ? ` — iptal edildi, ${periodEnd.toLocaleDateString("tr-TR")} tarihine kadar geçerli.`
            : "."}
        </p>
      ) : (
        <form action={startPro}>
          <button
            type="submit"
            className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-brand-foreground"
          >
            Pro&apos;ya geç
          </button>
          <p className="mt-2 text-xs text-muted-foreground">
            Aylık abonelik, istediğin zaman iptal edebilirsin. Fiyat ödeme sayfasında bölgene göre gösterilir.
          </p>
        </form>
      )}
    </div>
  );
}
