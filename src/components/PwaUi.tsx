import { Download, Smartphone, WifiOff } from "lucide-react";
import { useInstallPrompt, useOnlineStatus } from "@/lib/pwa";

/** Banner kecil saat perangkat tidak punya koneksi. Data tetap tidak bisa dimuat/diubah. */
export function OfflineBanner() {
  const online = useOnlineStatus();
  if (online) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed left-1/2 z-[70] flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--warn)] px-3.5 py-1.5 text-xs font-semibold text-white shadow-lg"
      style={{ top: "max(0.75rem, env(safe-area-inset-top))" }}
    >
      <WifiOff size={14} aria-hidden="true" />
      Sedang offline — data tidak bisa dimuat atau diubah
    </div>
  );
}

/**
 * Baris "Pasang aplikasi" untuk halaman Master data. Hanya tampil saat browser
 * menawarkan install (Chrome Android/desktop) atau saat sudah terpasang.
 */
export function InstallAppSection() {
  const { canInstall, installed, install } = useInstallPrompt();
  if (!canInstall && !installed) return null;
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-4 md:px-6">
      <div className="flex min-w-0 items-center gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[var(--slate-tint)] text-[var(--slate-deep)]" aria-hidden="true">
          <Smartphone size={20} strokeWidth={1.75} />
        </span>
        <div className="min-w-0">
          <div className="text-sm font-semibold text-[var(--navy)]">Pasang aplikasi</div>
          <div className="text-xs text-[var(--ink-soft)]">
            {installed ? "Jena Suite sudah terpasang di perangkat ini." : "Tambahkan Jena Suite ke layar utama Android agar terbuka seperti aplikasi."}
          </div>
        </div>
      </div>
      {canInstall && (
        <button type="button" className="btn shrink-0 px-4 text-xs" onClick={() => void install()}>
          <Download size={15} aria-hidden="true" />
          Pasang
        </button>
      )}
    </div>
  );
}
