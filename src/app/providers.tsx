"use client";

import { GarantiaProvider } from "@/lib/garantia-context";
import { ClienteProvider } from "@/lib/cliente-context";
import { PrestamoProvider } from "@/lib/prestamo-context";
import { DashboardProvider } from "@/lib/dashboard-context";
import { PagoProvider } from "@/lib/pago-context";
import { ContratoProvider } from "@/lib/contrato-context";

export default function Providers({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PrestamoProvider>
      <DashboardProvider>
        <ClienteProvider>
          <GarantiaProvider>
            <PagoProvider>
              <ContratoProvider>
                {children}
              </ContratoProvider>
            </PagoProvider>
          </GarantiaProvider>
        </ClienteProvider>
      </DashboardProvider>
    </PrestamoProvider>
  );
}
