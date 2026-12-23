import { useState } from "react";
import type { FormEvent } from "react";
import { KeyRound } from "lucide-react";
import { PageHeader, Section } from "@/components/bits";
import { changePassword, getSession } from "@/lib/auth";

export default function UbahSandi() {
  const email = getSession()?.user?.email ?? "";
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSuccess(false);
    if (next.length < 8) return setError("Kata sandi baru minimal 8 karakter.");
    if (next !== confirmation) return setError("Ulangi kata sandi baru belum sama.");
    if (next === current) return setError("Kata sandi baru harus berbeda dari kata sandi saat ini.");
    setLoading(true);
    try {
      await changePassword(current, next);
      setCurrent("");
      setNext("");
      setConfirmation("");
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kata sandi gagal diubah.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <PageHeader title="Ubah kata sandi" sub="Gunakan kata sandi yang kuat dan tidak dipakai di aplikasi lain." />
      <Section>
        <form onSubmit={submit} className="mx-auto w-full max-w-xl px-4 py-5 md:px-6 md:py-6">
          <div className="flex items-center gap-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[var(--slate-tint)] text-[var(--slate-deep)]" aria-hidden="true">
              <KeyRound size={20} strokeWidth={1.75} />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[var(--navy)]">Kata sandi akun</div>
              <div className="truncate text-xs text-[var(--ink-soft)]">{email || "Akun yang sedang masuk"}</div>
            </div>
          </div>

          <label className="mt-6 block text-sm font-medium text-[var(--ink)]">
            Kata sandi saat ini
            <input className="input mt-1.5 w-full" type="password" value={current} onChange={(e) => setCurrent(e.target.value)} required autoComplete="current-password" />
          </label>
          <label className="mt-4 block text-sm font-medium text-[var(--ink)]">
            Kata sandi baru
            <input className="input mt-1.5 w-full" type="password" minLength={8} value={next} onChange={(e) => setNext(e.target.value)} required autoComplete="new-password" />
          </label>
          <label className="mt-4 block text-sm font-medium text-[var(--ink)]">
            Ulangi kata sandi baru
            <input className="input mt-1.5 w-full" type="password" minLength={8} value={confirmation} onChange={(e) => setConfirmation(e.target.value)} required autoComplete="new-password" />
          </label>
          <p className="mt-2 text-xs text-[var(--ink-soft)]">Minimal 8 karakter dan berbeda dari kata sandi saat ini.</p>

          {error && <p role="alert" className="mt-4 rounded-xl bg-[var(--bad-tint)] px-3 py-2.5 text-sm text-[var(--bad)]">{error}</p>}
          {success && <p role="status" className="mt-4 rounded-xl bg-[var(--ok-tint)] px-3 py-2.5 text-sm text-[var(--ok)]">Kata sandi berhasil diubah. Gunakan kata sandi baru saat masuk berikutnya.</p>}

          <button className="btn mt-6 w-full md:w-auto" disabled={loading}>{loading ? "Menyimpan…" : "Simpan kata sandi baru"}</button>

          <p className="mt-5 border-t border-[var(--line)] pt-4 text-xs leading-relaxed text-[var(--ink-soft)]">
            Lupa kata sandi saat ini? Tekan Keluar di menu, lalu pilih &ldquo;Lupa kata sandi?&rdquo; di halaman masuk untuk menerima link reset lewat email.
          </p>
        </form>
      </Section>
    </div>
  );
}
