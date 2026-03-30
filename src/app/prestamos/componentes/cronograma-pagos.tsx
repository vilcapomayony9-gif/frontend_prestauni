"use client";

import { Calendar, CheckCircle2, AlertCircle, Clock } from "lucide-react";

interface Cuota {
  numero: number;
  monto_cuota: number;
  fecha_vencimiento: string;
  estado: "pendiente" | "pagado" | "parcial";
  monto_pagado: number;
  mora_generada: number;
}

export default function CronogramaPagos({ cuotas }: { cuotas: Cuota[] }) {
  if (!cuotas || cuotas.length === 0) {
    return (
      <div className="bg-slate-50 border border-dashed border-slate-200 rounded-xl p-8 text-center">
        <p className="text-slate-500 text-sm">Este préstamo no tiene cuotas generadas.</p>
      </div>
    );
  }

  const getStatusIcon = (estado: string) => {
    switch (estado) {
      case "pagado": return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case "parcial": return <Clock className="w-4 h-4 text-amber-500" />;
      default: return <AlertCircle className="w-4 h-4 text-slate-300" />;
    }
  };

  const getStatusStyle = (estado: string) => {
    switch (estado) {
      case "pagado": return "bg-emerald-50 text-emerald-700 border-emerald-100";
      case "parcial": return "bg-amber-50 text-amber-700 border-amber-100";
      default: return "bg-slate-50 text-slate-500 border-slate-100";
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-slate-900 border-b pb-2 mb-4">Cronograma de Pagos</h3>
      
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-xs">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left font-bold text-slate-500 uppercase tracking-wider">Cuota</th>
              <th className="px-4 py-3 text-left font-bold text-slate-500 uppercase tracking-wider">Vencimiento</th>
              <th className="px-4 py-3 text-right font-bold text-slate-500 uppercase tracking-wider">Monto</th>
              <th className="px-4 py-3 text-right font-bold text-slate-500 uppercase tracking-wider">Mora</th>
              <th className="px-4 py-3 text-right font-bold text-slate-500 uppercase tracking-wider">Pagado</th>
              <th className="px-4 py-3 text-center font-bold text-slate-500 uppercase tracking-wider">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {cuotas.map((cuota, idx) => (
              <tr key={idx} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3 whitespace-nowrap font-bold text-slate-700">
                  #{cuota.numero}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-slate-600">
                  <div className="flex items-center gap-1.5 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    {new Date(cuota.fecha_vencimiento).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </div>
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-right font-bold text-slate-900">
                  S/ {cuota.monto_cuota.toFixed(2)}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-right font-bold text-slate-900">
                  S/ {cuota.mora_generada > 0 ? `S/ ${cuota.mora_generada.toFixed(2)}` : "-"}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-right font-semibold text-emerald-600">
                  {cuota.monto_pagado > 0 ? `S/ ${cuota.monto_pagado.toFixed(2)}` : "-"}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-center">
                  <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase ${getStatusStyle(cuota.estado)}`}>
                    {getStatusIcon(cuota.estado)}
                    {cuota.estado}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-100 rounded-lg">
         <div className="flex items-center gap-2 text-blue-700">
            <Clock className="w-4 h-4" />
            <span className="text-[11px] font-medium">Las cuotas se actualizan automáticamente al registrar abonos.</span>
         </div>
      </div>
    </div>
  );
}
