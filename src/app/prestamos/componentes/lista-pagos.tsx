"use client";

import { useEffect, useState } from "react";
import { usePagos } from "@/lib/pago-context";
import { FileText, Download, Loader2, Calendar, CreditCard } from "lucide-react";



export default function ListaPagos({ prestamo_id }: { prestamo_id: string }) {
  const { pagos, obtenerPagosPorPrestamo } = usePagos();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPagos = async () => {
      setLoading(true);
      await obtenerPagosPorPrestamo(prestamo_id);
      setLoading(false);
    };
    fetchPagos();
  }, [prestamo_id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-slate-400">
        <Loader2 className="w-6 h-6 animate-spin mb-2" />
        <p className="text-xs font-medium">Cargando historial de pagos...</p>
      </div>
    );
  }

  if (pagos.length === 0) {
    return (
      <div className="bg-slate-50 border border-dashed border-slate-200 rounded-xl p-8 text-center">
        <p className="text-slate-500 text-sm">No se han registrado pagos para este préstamo todavía.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-bold text-slate-900 border-b pb-2 mb-4">Historial de Pagos</h3>
      
      <div className="space-y-2">
        {pagos.map((pago: any) => (
          <div 
            key={pago._id} 
            className="flex items-center justify-between bg-white border border-slate-200 p-4 rounded-xl hover:border-emerald-200 transition-colors group"
          >
            <div className="flex items-center gap-4">
              <div className="bg-emerald-50 p-2.5 rounded-lg text-emerald-600">
                <CreditCard className="w-5 h-5" />
              </div>
              
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">S/ {pago.monto_pagado.toFixed(2)}</span>
                  <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded border ${
                    pago.tipo === 'total' ? 'bg-blue-50 text-blue-600 border-blue-100' : 'bg-slate-50 text-slate-600 border-slate-100'
                  }`}>
                    {pago.tipo}
                  </span>
                </div>
                
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Calendar className="w-3 h-3" />
                  {new Date(pago.fecha_pago).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })}
                  <span className="mx-1">•</span>
                  <span className="capitalize">{pago.medio_pago}</span>
                </div>
              </div>
            </div>

            {pago.comprobante_pdf ? (
              <a 
                href={pago.comprobante_pdf} 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white px-3 py-2 rounded-lg text-xs font-bold transition-all shadow-sm group-hover:shadow-emerald-100"
              >
                <Download className="w-3.5 h-3.5" />
                Comprobante
              </a>
            ) : (
                <span className="text-[10px] text-slate-400 font-medium italic">Sin PDF cargado</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
