"use client";

import { useState } from "react";
import { usePrestamos } from "@/lib/prestamo-context";
import { usePagos } from "@/lib/pago-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function FormPago({ prestamo_id, onSuccess }: { prestamo_id: string, onSuccess?: () => void }) {
  const { prestamos, loading, obtenerPrestamos } = usePrestamos();
  const { crearPago } = usePagos();

  const [medioPago, setMedioPago] = useState("yape");
  const [loadingPago, setLoadingPago] = useState(false);

  const prestamo = prestamos.find(
    (p) => String(p._id || p.id) === String(prestamo_id)
  );

  if (loading) return <p className="text-blue-500 text-center p-4">Cargando...</p>;

  if (!prestamo) {
    return (
      <p className="text-red-500 text-center text-sm font-medium p-4">
        Préstamo no encontrado
      </p>
    );
  }

  // Buscar la próxima cuota pendiente o parcial
  const cuotas = prestamo.cuotas || [];
  const cuotaPendiente = cuotas.find(c => c.estado === "pendiente" || c.estado === "parcial");

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    if (!cuotaPendiente) {
      return toast.error("No hay cuotas pendientes por pagar.");
    }

    const principal = cuotaPendiente.monto_cuota - cuotaPendiente.monto_pagado;
    const mora = cuotaPendiente.mora_generada || 0;
    const totalAPagar = Math.round((principal + mora) * 100) / 100;

    if (!confirm(`¿Registrar pago de S/ ${totalAPagar} por la Cuota ${cuotaPendiente.numero}?`)) return;

    try {
      setLoadingPago(true);

      const nuevoPago = await crearPago({
        prestamo_id,
        monto_pagado: totalAPagar,
        monto_mora: mora,
        tipo: (prestamo.saldo_pendiente || 0) <= totalAPagar ? "total" : "abono",
        medio_pago: medioPago,
        numero_cuota: cuotaPendiente.numero,
      });

      await obtenerPrestamos();
      toast.success("Pago de cuota registrado correctamente");
      
      // Si el pago tiene PDF, permitir descargarlo inmediatamente
      if (nuevoPago && nuevoPago.comprobante_pdf) {
        window.open(nuevoPago.comprobante_pdf, '_blank');
      }

      onSuccess && onSuccess();

    } catch (error) {
      toast.error("Error al registrar pago");
    } finally {
      setLoadingPago(false);
    }
  };

  if (!cuotaPendiente) {
    return (
      <div className="bg-emerald-50 text-emerald-700 p-8 rounded-xl text-center shadow-sm">
        <h3 className="font-bold text-lg mb-2">¡Préstamo Completado!</h3>
        <p className="text-sm">Todas las cuotas de este préstamo ya están pagadas.</p>
      </div>
    );
  }

  const principal = cuotaPendiente.monto_cuota - cuotaPendiente.monto_pagado;
  const mora = cuotaPendiente.mora_generada || 0;
  const totalAPagar = Math.round((principal + mora) * 100) / 100;

  return (
    <form onSubmit={handleSubmit} className="space-y-4 bg-white p-5 rounded-xl shadow-md">
      
      {/* INFO DEL PRÉSTAMO Y CUOTA */}
      <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-3">
        
        <div className="flex justify-between items-center border-b pb-2">
          <div>
            <span className="text-xs uppercase font-bold text-slate-500 block mb-1">Próxima Cuota a Pagar</span>
            <span className="text-xl font-black text-slate-800">
              Cuota #{cuotaPendiente.numero} <span className="text-base text-slate-400 font-medium">de {prestamo.numero_cuotas || cuotas.length}</span>
            </span>
          </div>
          <div className="text-right">
            <span className="text-xs font-bold text-slate-500 uppercase block mb-1">Vencimiento</span>
            <span className={`text-sm font-bold px-2 py-1 rounded-md ${mora > 0 ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
              {new Date(cuotaPendiente.fecha_vencimiento).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })}
            </span>
          </div>
        </div>

        <div className="space-y-1 my-2">
          <div className="flex justify-between text-sm">
            <span className="text-slate-600 font-medium">Restante de Capital:</span>
            <span className="font-bold text-slate-800">S/ {principal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-red-600 font-medium">+ Mora Acumulada:</span>
            <span className="font-bold text-red-600">S/ {mora.toFixed(2)}</span>
          </div>
        </div>
        
        <div className="flex justify-between items-center bg-blue-50/50 p-3 rounded-lg border border-blue-100 mt-2">
          <span className="text-slate-800 font-bold uppercase text-xs">Total de la Cuota</span>
          <span className="text-xl font-black text-blue-700">S/ {totalAPagar.toFixed(2)}</span>
        </div>

      </div>

      {/* SELECT MEDIO PAGO */}
      <div>
        <label className="text-xs font-bold text-slate-600 uppercase mb-1 block">Medio de Pago</label>
        <select
          value={medioPago}
          onChange={(e) => setMedioPago(e.target.value)}
          className="w-full border-2 border-slate-200 rounded-lg p-3 text-sm font-medium bg-white focus:border-blue-500 outline-none transition-colors"
        >
          <option value="yape">Yape</option>
          <option value="plin">Plin</option>
          <option value="transferencia">Transferencia Bancaria</option>
          <option value="efectivo">Efectivo</option>
        </select>
      </div>

      {/* SUBMIT */}
      <Button
        type="submit"
        disabled={loadingPago || totalAPagar <= 0}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-6 text-lg rounded-xl shadow-lg shadow-blue-600/20"
      >
        {loadingPago ? "Procesando el pago..." : `Pagar Cuota #${cuotaPendiente.numero}`}
      </Button>

    </form>
  );
}