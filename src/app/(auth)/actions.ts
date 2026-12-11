"use server";

import type { Route } from "next";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { appUrl } from "@/lib/env.server";
import { safeNextPath, HOME_FOR } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { loginSchema, registerSchema } from "@/lib/validations/auth";

export type AuthFormState = { error: string | null };

/**
 * Supabase Auth answers in English; the forms are Turkish. Known codes get a
 * Turkish sentence, anything else a generic one (the raw message can leak
 * details such as rate-limit internals).
 */
function authErrorMessage(error: { code?: string; message: string }): string {
  switch (error.code) {
    case "invalid_credentials":
      return "E-posta ya da parola hatalı.";
    case "email_not_confirmed":
      return "Giriş yapmadan önce e-posta adresini doğrulaman gerekiyor.";
    case "user_already_exists":
    case "email_exists":
      return "Bu e-posta ile kayıtlı bir hesap zaten var. Giriş yapmayı dene.";
    case "weak_password":
      return "Bu parola çok zayıf. Daha uzun ya da tahmini zor bir parola seç.";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Çok fazla deneme yapıldı. Biraz bekleyip tekrar dene.";
    default:
      return "Bir sorun oluştu, lütfen tekrar dene.";
  }
}

export async function login(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: "Geçerli bir e-posta ve parola gir." };

  const next = safeNextPath(formData.get("next")?.toString());
  const supabase = await createClient();
  const { data: signInData, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: authErrorMessage(error) };

  let destination: Route = "/dashboard";
  if (!next && signInData.user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, email")
      .eq("id", signInData.user.id)
      .single();
    if (profile) {
      const isOwner = Boolean(
        process.env.ADMIN_DIGEST_EMAIL &&
          profile.email?.toLowerCase() === process.env.ADMIN_DIGEST_EMAIL.toLowerCase(),
      );
      const role = isOwner ? "ADMIN" : profile.role;
      destination = HOME_FOR[role] ?? "/dashboard";
    }
  }

  revalidatePath("/", "layout");
  redirect((next ?? destination) as Route);
}

export async function register(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = registerSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    fullName: formData.get("fullName"),
    role: formData.get("role"),
    referralSource: formData.get("referralSource"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Bilgileri kontrol edip tekrar dene." };
  }

  // The form checks this client-side too; the server check covers direct posts.
  if (formData.get("passwordConfirm") !== parsed.data.password) {
    return { error: "Parolalar eşleşmiyor." };
  }

  const next = safeNextPath(formData.get("next")?.toString());
  const { email, password, fullName, role, referralSource } = parsed.data;
  const supabase = await createClient();
  const callbackUrl = new URL(`${appUrl()}/auth/callback`);
  if (next) callbackUrl.searchParams.set("next", next);

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: callbackUrl.toString(),
      // Consumed by the handle_new_user trigger to seed the profile row.
      data: { full_name: fullName, role, referral_source: referralSource },
    },
  });
  if (error) return { error: authErrorMessage(error) };

  // Supabase returns a session here only when email confirmation is switched
  // off for the project. Branching on it means the app is correct under both
  // settings: straight into the dashboard when nothing has to be confirmed,
  // and a clear pending state when it does. Reading the setting itself is not
  // possible from the client, and assuming it is what stranded new accounts on
  // a bare sign-in form.
  if (data.session) {
    revalidatePath("/", "layout");
    redirect((next ?? "/dashboard") as Route);
  }

  redirect(
    (next
      ? `/login?checkEmail=1&next=${encodeURIComponent(next)}`
      : "/login?checkEmail=1") as Route,
  );
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
