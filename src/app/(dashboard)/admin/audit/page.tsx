import { EmptyState, PageHeading } from "@/components/page-shell";
import { requireRole } from "@/lib/auth/session";
import { listAdminActivity } from "@/lib/data/admin-activity";

const EVENT_LABEL: Record<string, string> = {
  user_suspended: "Kullanıcı askıya alındı",
  profile_unlisted: "Profil yayından kaldırıldı",
  user_unsuspended: "Kullanıcının askısı kaldırıldı",
  user_role_changed: "Kullanıcı rolü değişti",
  user_profile_edited: "Kullanıcı profili düzenlendi",
  user_deleted: "Kullanıcı silindi",
};

export default async function AdminAuditPage() {
  await requireRole("ADMIN");
  const activity = await listAdminActivity();

  return (
    <>
      <PageHeading
        title="Kayıt defteri"
        subtitle="Her admin aksiyonu, yalnızca eklenen ve hiç silinmeyen kayıt"
      />

      <h2 className="text-sm font-bold text-zinc-950 dark:text-zinc-50">Admin aksiyonları</h2>

      {activity.length === 0 ? (
        <EmptyState
          title="Henüz admin aksiyonu yok"
          description="Bir admin kullanıcı askıya alır ya da bir profili yayından kaldırırsa burada görünür."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
          <table className="w-full min-w-[42rem] text-sm">
            <thead>
              <tr className="border-b border-zinc-200 text-left dark:border-zinc-800">
                <th className="px-5 py-3 text-xs font-medium tracking-wide text-zinc-500 uppercase">
                  Zaman
                </th>
                <th className="px-5 py-3 text-xs font-medium tracking-wide text-zinc-500 uppercase">
                  Aksiyon
                </th>
                <th className="px-5 py-3 text-xs font-medium tracking-wide text-zinc-500 uppercase">
                  Kim
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {activity.map((row) => (
                <tr key={row.id} className="fade-in hover:bg-zinc-50 dark:hover:bg-zinc-900/50">
                  <td className="tnum px-5 py-3 whitespace-nowrap text-zinc-500 dark:text-zinc-400">
                    {row.created_at.slice(0, 16).replace("T", " ")}
                  </td>
                  <td className="px-5 py-3">
                    {EVENT_LABEL[row.event_type] ?? row.event_type}
                  </td>
                  <td className="px-5 py-3 text-zinc-500 dark:text-zinc-400">
                    {row.actor?.full_name ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

    </>
  );
}
