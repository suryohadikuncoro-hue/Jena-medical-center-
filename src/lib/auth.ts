const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
const STORAGE_KEY = "jena.auth.session";
/** Event window yang dipancarkan setiap sesi login/logout berubah. */
export const AUTH_CHANGE_EVENT = "jena:auth-change";

export type AuthSession = { access_token: string; refresh_token?: string; user?: { email?: string } };
type AuthErrorPayload = { error_description?: string; msg?: string; message?: string; error?: string; error_code?: string };

function config() {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    throw new Error("Konfigurasi Supabase Auth belum tersedia");
  }
  return { url: SUPABASE_URL, key: SUPABASE_KEY };
}

function notifyAuthChange() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

/** Terjemahkan pesan error Supabase Auth yang umum ke bahasa Indonesia. */
export function authErrorMessage(raw: string | null | undefined, fallback = "Terjadi kesalahan. Silakan coba lagi.") {
  const text = (raw ?? "").trim();
  if (!text) return fallback;
  const message = text.toLowerCase();
  if (message.includes("invalid login credentials") || message.includes("invalid_grant")) return "Email atau kata sandi salah.";
  if (message.includes("rate limit") || message.includes("too many requests") || message.includes("only request this after")) return "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.";
  if (message.includes("different from the old password") || message.includes("should be different")) return "Kata sandi baru harus berbeda dari kata sandi saat ini.";
  if (message.includes("password should be at least") || message.includes("password is too short") || message.includes("weak password")) return "Kata sandi minimal 8 karakter.";
  if (message.includes("error sending") || message.includes("smtp")) return "Email reset gagal dikirim. Hubungi admin untuk memeriksa pengaturan email.";
  if (message.includes("expired") || message.includes("invalid jwt") || message.includes("invalid token") || message.includes("invalid claim")) return "Sesi atau link sudah kedaluwarsa. Silakan minta link reset baru.";
  if (message.includes("failed to fetch") || message.includes("networkerror") || message.includes("load failed")) return "Tidak dapat terhubung ke server. Periksa koneksi internet.";
  return text;
}

function errorFromPayload(payload: AuthErrorPayload | null | undefined, fallback: string) {
  const raw = payload?.error_description ?? payload?.msg ?? payload?.message ?? payload?.error;
  return authErrorMessage(raw, fallback);
}

export function getSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AuthSession) : null;
  } catch {
    return null;
  }
}

export function getRecoverySession(): AuthSession | null {
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  if (hash.get("type") !== "recovery") return null;
  const accessToken = hash.get("access_token");
  if (!accessToken) return null;
  return {
    access_token: accessToken,
    refresh_token: hash.get("refresh_token") ?? undefined,
  };
}

/** Pesan untuk link recovery yang gagal (kedaluwarsa / sudah pernah dipakai). */
export function getRecoveryError(): string | null {
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const code = (hash.get("error_code") ?? hash.get("error") ?? "").toLowerCase();
  if (!code) return null;
  const description = (hash.get("error_description") ?? "").toLowerCase();
  if (code === "otp_expired" || description.includes("expired")) {
    return "Link reset kata sandi sudah kedaluwarsa atau pernah dipakai. Silakan minta link baru.";
  }
  return "Link reset kata sandi tidak valid. Silakan minta link baru.";
}

export function clearRecoveryUrl() {
  window.history.replaceState({}, document.title, `${window.location.pathname}${window.location.search}`);
}

export function getAccessToken() {
  return getSession()?.access_token ?? null;
}

export async function refreshSession() {
  const session = getSession();
  if (!session?.refresh_token) return null;
  const { url, key } = config();
  const response = await fetch(`${url}/auth/v1/token?grant_type=refresh_token`, {
    method: "POST",
    headers: { apikey: key, "content-type": "application/json" },
    body: JSON.stringify({ refresh_token: session.refresh_token }),
  });
  if (!response.ok) {
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
  const next = (await response.json()) as AuthSession;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export async function signIn(email: string, password: string) {
  const { url, key } = config();
  const response = await fetch(`${url}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: key, "content-type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const payload = (await response.json().catch(() => null)) as (AuthSession & AuthErrorPayload) | null;
  if (!response.ok || !payload?.access_token) throw new Error(errorFromPayload(payload, "Login gagal"));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  notifyAuthChange();
}

/** Kirim email berisi link untuk membuat kata sandi baru (alur "Lupa kata sandi?"). */
export async function requestPasswordReset(email: string) {
  const { url, key } = config();
  const redirectTo = `${window.location.origin}/`;
  const response = await fetch(`${url}/auth/v1/recover?redirect_to=${encodeURIComponent(redirectTo)}`, {
    method: "POST",
    headers: { apikey: key, "content-type": "application/json" },
    body: JSON.stringify({ email }),
  });
  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as AuthErrorPayload | null;
    throw new Error(errorFromPayload(payload, "Link reset gagal dikirim. Coba lagi."));
  }
}

export async function updatePassword(session: AuthSession, password: string) {
  const { url, key } = config();
  const response = await fetch(`${url}/auth/v1/user`, {
    method: "PUT",
    headers: {
      apikey: key,
      Authorization: `Bearer ${session.access_token}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({ password }),
  });
  const payload = (await response.json().catch(() => null)) as (AuthErrorPayload & { email?: string }) | null;
  if (!response.ok) throw new Error(errorFromPayload(payload, "Kata sandi gagal diperbarui."));
  const next: AuthSession = {
    ...session,
    user: { ...session.user, email: payload?.email ?? session.user?.email },
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  notifyAuthChange();
  return next;
}

/**
 * Ubah kata sandi untuk pengguna yang sedang login.
 * Kata sandi saat ini diverifikasi dengan login ulang ke Supabase sebelum diganti.
 */
export async function changePassword(currentPassword: string, newPassword: string) {
  const session = getSession();
  if (!session?.access_token) throw new Error("Sesi tidak ditemukan. Silakan masuk ulang.");
  const { url, key } = config();

  let email = session.user?.email;
  if (!email) {
    const me = await fetch(`${url}/auth/v1/user`, {
      headers: { apikey: key, Authorization: `Bearer ${session.access_token}` },
    });
    const mePayload = (await me.json().catch(() => null)) as { email?: string } | null;
    if (!me.ok || !mePayload?.email) throw new Error("Sesi tidak valid. Silakan masuk ulang.");
    email = mePayload.email;
  }

  const verify = await fetch(`${url}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: key, "content-type": "application/json" },
    body: JSON.stringify({ email, password: currentPassword }),
  });
  const verified = (await verify.json().catch(() => null)) as (AuthSession & AuthErrorPayload) | null;
  if (!verify.ok || !verified?.access_token) {
    const raw = (verified?.error_description ?? verified?.msg ?? verified?.error ?? "").toLowerCase();
    if (raw.includes("invalid login credentials") || raw.includes("invalid_grant")) {
      throw new Error("Kata sandi saat ini salah.");
    }
    throw new Error(errorFromPayload(verified, "Kata sandi saat ini gagal diverifikasi."));
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(verified));
  return updatePassword(verified, newPassword);
}

export async function signOut() {
  const session = getSession();
  if (session?.access_token && SUPABASE_URL && SUPABASE_KEY) {
    await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${session.access_token}` },
    }).catch(() => undefined);
  }
  localStorage.removeItem(STORAGE_KEY);
  notifyAuthChange();
}
