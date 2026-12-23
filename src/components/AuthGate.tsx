import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { AUTH_CHANGE_EVENT, clearRecoveryUrl, getRecoveryError, getRecoverySession, getSession } from "@/lib/auth";
import Login from "@/pages/Login";
import ResetPassword from "@/pages/ResetPassword";

export default function AuthGate({ children }: { children: ReactNode }) {
  const [session, setSession] = useState(() => getSession());
  const [recoverySession, setRecoverySession] = useState(() => getRecoverySession());
  const [recoveryNotice, setRecoveryNotice] = useState<string | null>(() => (getRecoverySession() ? null : getRecoveryError()));

  // Bersihkan hash error dari URL setelah pesannya ditangkap.
  useEffect(() => {
    if (recoveryNotice) clearRecoveryUrl();
  }, [recoveryNotice]);

  // Sinkronkan sesi saat login / logout / ubah sandi terjadi di mana pun (termasuk tab lain).
  useEffect(() => {
    const sync = () => setSession(getSession());
    window.addEventListener(AUTH_CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  if (recoverySession) {
    return (
      <ResetPassword
        session={recoverySession}
        onSuccess={() => {
          clearRecoveryUrl();
          setSession(getSession());
          setRecoverySession(null);
        }}
        onCancel={() => {
          clearRecoveryUrl();
          setRecoverySession(null);
        }}
      />
    );
  }
  if (!session?.access_token) {
    return (
      <Login
        onSuccess={() => {
          setRecoveryNotice(null);
          setSession(getSession());
        }}
        notice={recoveryNotice}
      />
    );
  }
  return <>{children}</>;
}
