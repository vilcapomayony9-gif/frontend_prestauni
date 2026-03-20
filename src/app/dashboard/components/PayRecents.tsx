"use client";

import { CreditCard } from "lucide-react";
import { PrestamoConRelaciones } from "@/lib/types";
import { useDashboard } from "@/lib/dashboard-context";

interface Props {
  prestamos: PrestamoConRelaciones[];
  
}

export default function PayRecents({ prestamos }: Props) {

  // Obtener todos los pagos
  const pagos = prestamos
    .flatMap(p =>
      p.pagos?.map(pago => ({
        ...pago,
        cliente_id: p.cliente_id,
        cliente: p.cliente
      }))
    )
    .sort(
      (a, b) =>
        new Date(b.fecha_pago).getTime() -
        new Date(a.fecha_pago).getTime()
    )
    .slice(0, 5);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">

      {/* Título */}
      <div className="flex items-center gap-2 mb-4">
        <CreditCard className="text-emerald-600 w-5 h-5" />
        <h3 className="font-semibold text-gray-800">
          Pagos Recientes
        </h3>
      </div>

      {/* Lista */}
      <div className="space-y-3">

        {pagos?.map((pago) => (
          <div
            key={pago.id || (pago as any)._id}
            className="flex items-start justify-between rounded-lg p-3 border bg-gray-50"
          >

            {/* Info */}
            <div>
              <p className="font-medium text-gray-900 text-sm">
                {pago.cliente?.codigo_universitario} {pago.cliente?.apellidos}
              </p>

              <p className="text-xs text-gray-600">
                Pago: S/ {pago.monto_pagado.toFixed(2)}
              </p>

              <p className="text-xs text-gray-500">
                {pago.medio_pago}
              </p>
            </div>

            {/* Fecha */}
            <span className="text-xs text-gray-500">
              {new Date(pago.fecha_pago).toLocaleDateString()}
            </span>

          </div>
        ))}

      </div>

      {/* Footer */}
      <button className="w-full mt-4 text-sm text-emerald-600 hover:text-emerald-700 font-medium">
        Ver todos los pagos →
      </button>

    </div>
  );
}