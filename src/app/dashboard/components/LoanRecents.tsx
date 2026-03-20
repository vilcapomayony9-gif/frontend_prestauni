"use client";

import { Clock } from "lucide-react";
import { PrestamoConRelaciones } from "@/lib/types";

interface Props {
  prestamos: PrestamoConRelaciones[];
}

export default function LoanRecents({ prestamos }: Props) {

  const recientes = [...prestamos]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">

      {/* Título */}
      <div className="flex items-center gap-2 mb-4">
        <Clock className="text-emerald-600 w-5 h-5" />
        <h3 className="font-semibold text-gray-800">
          Préstamos Recientes
        </h3>
      </div>

      {/* Lista */}
      <div className="space-y-3">

        {recientes.map((p) => {

          const pagado = p.pagos?.reduce(
            (sum, pago) => sum + pago.monto_pagado,
            0
          );

          const saldo = p.monto_total - pagado;

          return (
            <div
              key={p.id || p._id}
              className="flex items-start justify-between rounded-lg p-3 border bg-gray-50"
            >

              {/* Cliente */}
              <div>
                <p className="font-medium text-gray-900 text-sm">
                  {p.cliente?.nombres} {p.cliente?.apellidos}
                </p>

                <p className="text-xs text-gray-600">
                  Préstamo: S/ {p.monto_prestado.toFixed(2)}
                </p>

                <p className="text-xs text-gray-500">
                  Saldo: S/ {saldo.toFixed(2)}
                </p>
              </div>

              {/* Estado */}
              <span className="text-xs text-gray-500">
                {new Date(p.createdAt).toLocaleDateString()}
              </span>

            </div>
          );
        })}

      </div>

      {/* Footer */}
      <button className="w-full mt-4 text-sm text-emerald-600 hover:text-emerald-700 font-medium">
        Ver todos los préstamos →
      </button>

    </div>
  );
}