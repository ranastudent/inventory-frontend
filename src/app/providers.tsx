"use client";

import { AuthProvider } from "@/lib/auth";
import { I18nProvider } from "@/lib/i18n";
import { ThemeProvider } from "@/lib/theme";
import { ToastProvider } from "@/components/Toast";
import { WarehouseProvider } from "@/lib/warehouse";
import { ServiceWorkerRegister } from "@/components/ServiceWorker";
import { BackendWatcher } from "@/components/BackendStatus";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <I18nProvider>
        <ToastProvider>
          <ServiceWorkerRegister />
          <BackendWatcher />
          <AuthProvider>
            <WarehouseProvider>{children}</WarehouseProvider>
          </AuthProvider>
        </ToastProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}
