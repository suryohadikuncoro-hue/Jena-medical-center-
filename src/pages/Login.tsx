import { useState } from "react";
import type { FormEvent } from "react";
import { ArrowLeft, MailCheck } from "lucide-react";
import { requestPasswordReset, signIn } from "@/lib/auth";

export default function Login({ onSuccess, notice }: { onSuccess: () => void; notice?: string | null }) {
  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [info, setInfo] = useState<string | null>(notice ?? null);
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setInfo(null);
    try {
      await signIn(email, password);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login gagal");
    } finally {
      setLoading(false);
    }
  }

  async function submitForgot(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setInfo(null);
    try {
      const target = email.trim();
      await requestPasswordReset(target);
      // Pesan selalu generik supaya tidak membocorkan email mana yang terdaftar.
      setSentTo(target);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Link reset gagal dikirim.");
    } finally {
      setLoading(false);
    }
  }

  function openForgot() {
    setMode("forgot");
    setError("");
    setInfo(null);
  }

  function backToLogin() {
    setMode("login");
    setSentTo(null);
    setError("");
  }

  return (
    <main className="grid min-h-[100dvh] bg-[var(--navy)] md:grid-cols-[1.1fr_1fr]">
      <section className="hidden flex-col justify-between p-12 text-white md:flex">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-[var(--mint)] font-display text-lg font-extrabold text-[var(--navy)]" aria-hidden="true">J</span>
          <span className="font-display text-base font-bold">Jena Business Suite</span>
        </div>
        <div className="max-w-md">
          <h2 className="font-display text-4xl font-extrabold leading-tight">Pesanan, faktur, dan pembukuan dalam satu tempat.</h2>
          <p className="mt-4 text-sm leading-relaxed text-white/65">Pantau pesanan pelanggan sampai pembayaran tanpa pindah-pindah catatan.</p>
        </div>
        <p className="text-xs text-white/45">Jena Medical Center</p>
      </section>

      <section className="flex items-center justify-center bg-[var(--paper)] px-4 py-10 md:rounded-l-[2rem]">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3 md:hidden">
            <span className="grid size-10 place-items-center rounded-xl bg-[var(--navy)] font-display text-lg font-extrabold text-[var(--mint)]" aria-hidden="true">J</span>
            <span className="font-display text-base font-bold text-[var(--navy)]">Jena Business Suite</span>
          </div>

          {info && mode === "login" && (
            <p role="alert" className="mb-5 rounded-xl bg-[var(--warn-tint)] px-3 py-2.5 text-sm text-[var(--warn)]">{info}</p>
          )}

          {mode === "forgot" ? (
            sentTo ? (
              <div>
                <span className="grid size-11 place-items-center rounded-2xl bg-[var(--slate-tint)] text-[var(--slate-deep)]" aria-hidden="true">
                  <MailCheck size={22} strokeWidth={1.75} />
                </span>
                <h1 className="mt-4 font-display text-2xl font-extrabold text-[var(--navy)]">Periksa email Anda</h1>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-soft)]">
                  Jika <span className="font-semibold text-[var(--ink)]">{sentTo}</span> terdaftar, link untuk membuat kata sandi baru sudah dikirim ke email tersebut. Cek juga folder Spam atau Promosi.
                </p>
                <button type="button" className="btn btn-ghost mt-6 w-full" onClick={backToLogin}>
                  <ArrowLeft size={16} aria-hidden="true" />
                  Kembali ke halaman masuk
                </button>
              </div>
            ) : (
              <form onSubmit={submitForgot}>
                <h1 className="font-display text-2xl font-extrabold text-[var(--navy)]">Lupa kata sandi</h1>
                <p className="mt-1.5 text-sm text-[var(--ink-soft)]">Masukkan email akun kerja Anda. Kami akan mengirim link untuk membuat kata sandi baru.</p>
                <label className="mt-7 block text-sm font-medium text-[var(--ink)]">
                  Email
                  <input className="input mt-1.5" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
                </label>
                {error && <p role="alert" className="mt-4 rounded-xl bg-[var(--bad-tint)] px-3 py-2.5 text-sm text-[var(--bad)]">{error}</p>}
                <button className="btn mt-6 w-full" disabled={loading}>{loading ? "Mengirim…" : "Kirim link reset"}</button>
                <button type="button" className="mt-3 flex min-h-11 w-full items-center justify-center gap-1.5 text-sm font-semibold text-[var(--slate-deep)]" onClick={backToLogin}>
                  <ArrowLeft size={16} aria-hidden="true" />
                  Kembali ke halaman masuk
                </button>
              </form>
            )
          ) : (
            <form onSubmit={submit}>
              <h1 className="font-display text-2xl font-extrabold text-[var(--navy)]">Masuk</h1>
              <p className="mt-1.5 text-sm text-[var(--ink-soft)]">Gunakan akun kerja yang sudah didaftarkan.</p>
              <label className="mt-7 block text-sm font-medium text-[var(--ink)]">
                Email
                <input className="input mt-1.5" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
              </label>
              <div className="mt-4 flex items-baseline justify-between gap-2">
                <label htmlFor="login-password" className="text-sm font-medium text-[var(--ink)]">Kata sandi</label>
                <button type="button" className="min-h-8 text-xs font-semibold text-[var(--slate-deep)] hover:text-[var(--navy)]" onClick={openForgot}>
                  Lupa kata sandi?
                </button>
              </div>
              <input id="login-password" className="input mt-1.5" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
              {error && <p role="alert" className="mt-4 rounded-xl bg-[var(--bad-tint)] px-3 py-2.5 text-sm text-[var(--bad)]">{error}</p>}
              <button className="btn mt-6 w-full" disabled={loading}>{loading ? "Memproses…" : "Masuk"}</button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
