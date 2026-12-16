import { redirect } from "next/navigation";

import { HOME_FOR, requireSession } from "@/lib/auth/session";

/** Default landing after sign-in: send each role to its own panel. */
export default async function DashboardPage(): Promise<never> {
  const session = await requireSession();
  redirect(HOME_FOR[session.role]);
}
