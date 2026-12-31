"use client";

import { AuthProvider } from "@/lib/auth";
import { I18nProvider } from "@/lib/i18n";
import { WarehouseProvider } from "@/lib/warehouse";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <I18nProvider>
      <AuthProvider>
        <WarehouseProvider>{children}</WarehouseProvider>
      </AuthProvider>
    </I18nProvider>
  );
}
