import "@/lib/logger";
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import { TRPCProvider } from "@/providers/trpc"
import AuthGate from "@/components/AuthGate"
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <TRPCProvider>
        <AuthGate>
          <App />
        </AuthGate>
      </TRPCProvider>
    </BrowserRouter>
  </StrictMode>,
)

// Service worker hanya di build production (dev server tetap tanpa cache).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error) => {
      console.warn('Service worker gagal didaftarkan', error);
    });
  });
}
