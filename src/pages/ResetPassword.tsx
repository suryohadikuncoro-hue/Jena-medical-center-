import { useState } from "react";
import type { FormEvent } from "react";
import { ArrowLeft } from "lucide-react";
import type { AuthSession } from "@/lib/auth";
import { updatePassword } from "@/lib/auth";

export default function ResetPassword({ session, onSuccess, onCancel }: { session: AuthSession; onSuccess: () => void; onCancel: () => void }) {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (password.length < 8) return setError("Kata sandi baru minimal 8 karakter.");
    if (password !== confirmation) return setError("Ulangi kata sandi belum sama.");
    setLoading(true);
    try {
      await updatePassword(session, password);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kata sandi gagal diperbarui.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-[var(--paper)] px-4 py-10">
      <form onSubmit={submit} className="w-full max-w-sm">
        <div className="mb-8 flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-[var(--navy)] font-display text-lg font-extrabold text-[var(--mint)]" aria-hidden="true">J</span>
          <span className="font-display text-base font-bold text-[var(--navy)]">Jena Business Suite</span>
        </div>
        <h1 className="font-display text-2xl font-extrabold text-[var(--navy)]">Buat kata sandi baru</h1>
        <p className="mt-1.5 text-sm text-[var(--ink-soft)]">Masukkan kata sandi baru untuk akun Anda. Setelah tersimpan, Anda langsung masuk ke aplikasi.</p>
        <label className="mt-7 block text-sm font-medium text-[var(--ink)]">
          Kata sandi baru
          <input className="input mt-1.5" type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="new-password" />
        </label>
        <label className="mt-4 block text-sm font-medium text-[var(--ink)]">
          Ulangi kata sandi baru
          <input className="input mt-1.5" type="password" minLength={8} value={confirmation} onChange={(e) => setConfirmation(e.target.value)} required autoComplete="new-password" />
        </label>
        <p className="mt-2 text-xs text-[var(--ink-soft)]">Minimal 8 karakter.</p>
        {error && <p role="alert" className="mt-4 rounded-xl bg-[var(--bad-tint)] px-3 py-2.5 text-sm text-[var(--bad)]">{error}</p>}
        <button className="btn mt-6 w-full" disabled={loading}>{loading ? "Menyimpan…" : "Simpan kata sandi baru"}</button>
        <button type="button" className="mt-3 flex min-h-11 w-full items-center justify-center gap-1.5 text-sm font-semibold text-[var(--slate-deep)]" onClick={onCancel}>
          <ArrowLeft size={16} aria-hidden="true" />
          Batal, kembali ke halaman masuk
        </button>
      </form>
    </main>
  );
}
