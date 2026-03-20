"use client";

import { useState } from "react";
import { usePrestamos } from "@/lib/prestamo-context";
import { usePagos } from "@/lib/pago-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function FormPago({ prestamo_id, onSuccess }) {
  const { prestamos, loading, obtenerPrestamos } = usePrestamos();
  const { crearPago } = usePagos();

  const [monto, setMonto] = useState("");
  const [medioPago, setMedioPago] = useState("yape");
  const [loadingPago, setLoadingPago] = useState(false);

  const prestamo = prestamos.find(
    (p) => String(p._id || p.id) === String(prestamo_id)
  );

  if (loading) return <p className="text-blue-500 text-center">Cargando...</p>;

  if (!prestamo) {
    return (
      <p className="text-red-500 text-center text-sm font-medium">
        Préstamo no encontrado
      </p>
    );
  }

  const montoNum = Number(monto || 0);
  const saldoFinal = prestamo.saldo_pendiente - montoNum;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!monto || montoNum <= 0) {
      return toast.error("Ingrese un monto válido");
    }

    if (montoNum > prestamo.saldo_pendiente) {
      return toast.error("El monto excede el saldo pendiente");
    }

    if (!confirm(`¿Registrar pago de S/ ${montoNum}?`)) return;

    try {
      setLoadingPago(true);

      await crearPago({
        prestamo_id,
        monto_pagado: montoNum,
        tipo:
          montoNum === prestamo.saldo_pendiente ? "total" : "abono",
        medio_pago: medioPago,
      });

      await obtenerPrestamos();
      setMonto("");

      toast.success("Pago registrado correctamente");

      onSuccess && onSuccess();

    } catch (error) {
      toast.error("Error al registrar pago");
    } finally {
      setLoadingPago(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 bg-white p-5 rounded-xl shadow-md">

      {/* INFO */}
      <div className="bg-slate-50 p-3 rounded-lg text-sm space-y-1">
        <p><strong>Total:</strong> S/ {prestamo.monto_total}</p>
        <p><strong>Pendiente:</strong> S/ {prestamo.saldo_pendiente}</p>

        {/* progreso */}
        <div className="w-full bg-slate-200 rounded-full h-2 mt-2">
          <div
            className="bg-blue-500 h-2 rounded-full"
            style={{
              width: `${(1 - prestamo.saldo_pendiente / prestamo.monto_total) * 100}%`
            }}
          />
        </div>
      </div>

      {/* INPUT */}
      <Input
        type="number"
        step="0.01"
        min="0"
        placeholder="Monto a pagar"
        value={monto}
        onChange={(e) => setMonto(e.target.value)}
      />

      {/* CALCULO EN VIVO */}
      {monto && (
        <p className="text-sm text-slate-500">
          Saldo después del pago:{" "}
          <span className="font-bold text-green-600">
            S/ {saldoFinal > 0 ? saldoFinal : 0}
          </span>
        </p>
      )}

      {/* SELECT */}
      <select
        value={medioPago}
        onChange={(e) => setMedioPago(e.target.value)}
        className="w-full border rounded-lg p-2 text-sm"
      >
        <option value="efectivo">Efectivo</option>
        <option value="yape">Yape</option>
        <option value="plin">Plin</option>
        <option value="transferencia">Transferencia</option>
      </select>

      {/* PAGAR TODO */}
      <Button
        type="button"
        onClick={() => setMonto(String(prestamo.saldo_pendiente))}
        className="w-full bg-green-600 hover:bg-green-700 text-white"
      >
        💰 Pagar Todo
      </Button>

      {/* SUBMIT */}
      <Button
        type="submit"
        disabled={loadingPago || !monto || montoNum <= 0}
        className="w-full bg-black hover:bg-blue-700 text-white"
      >
        {loadingPago ? "Procesando..." : "Registrar Pago"}
      </Button>
    </form>
  );
}