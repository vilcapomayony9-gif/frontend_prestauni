"use client";

import { AlertTriangle, Clock } from "lucide-react";
import { PrestamoConRelaciones } from "@/lib/types";

interface Props {
  prestamos: PrestamoConRelaciones[];
}

export default function LoanAlerts({ prestamos }: Props) {

  const hoy = new Date();

  const alerts = prestamos
    .map((p) => {

      const vencimiento = new Date(p.fecha_vencimiento);

      const diffTime = vencimiento.getTime() - hoy.getTime();

      const dias = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      const pagado = p.pagos.reduce(
        (sum, pago) => sum + pago.monto_pagado,
        0
      );

      const saldo = p.monto_total - pagado;

      if (saldo <= 0) return null;

      if (dias < 0) {
        return {
          name: `${p.cliente?.nombres} ${p.cliente?.apellidos}`,
          debt: `S/ ${saldo.toFixed(2)}`,
          status: "Vencido",
          type: "vencido" as const
        };
      }

      if (dias <= 5) {
        return {
          name: `${p.cliente?.nombres} ${p.cliente?.apellidos}`,
          debt: `S/ ${saldo.toFixed(2)}`,
          status: `Vence en ${dias} días`,
          type: "proximo" as const
        };
      }

      return null;
    })
    .filter(Boolean)
    .sort((a, b) => {
      if (a?.type === "vencido") return -1;
      if (b?.type === "vencido") return 1;
      return 0;
    })

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">

      {/* Título */}
      <div className="flex items-center gap-2 mb-4">
        <AlertTriangle className="text-red-500 w-5 h-5" />
        <h3 className="font-semibold text-gray-800">
          Préstamos por vencer
        </h3>
      </div>

      {/* Lista */}
      <div className="space-y-3">

        {alerts.length === 0 && (
          <p className="text-sm text-gray-500">
            No hay préstamos por vencer
          </p>
        )}

        {alerts.map((p, i) => {

          const isOverdue = p?.type === "vencido";

          return (
            <div
              key={i}
              className={`flex items-start justify-between rounded-lg p-3 border ${
                isOverdue
                  ? "bg-red-50 border-red-200"
                  : "bg-amber-50 border-amber-200"
              }`}
            >

              {/* Info */}
              <div>
                <p className="font-medium text-gray-900 text-sm">
                  {p?.name}
                </p>

                <p className="text-xs text-gray-600">
                  Deuda: {p?.debt}
                </p>
              </div>

              {/* Estado */}
              <div className="flex items-center gap-2">

                {isOverdue ? (
                  <span className="flex items-center gap-1 text-red-600 text-xs font-semibold">
                    <AlertTriangle className="w-4 h-4" />
                    {p?.status}
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-amber-600 text-xs font-semibold">
                    <Clock className="w-4 h-4" />
                    {p?.status}
                  </span>
                )}

              </div>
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