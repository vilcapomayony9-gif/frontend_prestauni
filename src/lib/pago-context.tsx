"use client";

import React, { createContext, useContext, useState } from "react";
import { apiFetch } from "./apiFetch";

interface Pago {
  _id: string;
  prestamo_id: string;
  monto_pagado: number;
  monto_mora?: number;
  tipo: "abono" | "total";
  medio_pago: string;
  fecha_pago: string;
  comprobante_pdf?: string;
  numero_cuota?: number;
}

interface PagoContextType {
  pagos: Pago[];
  crearPago: (data: Partial<Pago>) => Promise<Pago>;
  obtenerPagosPorPrestamo: (prestamo_id: string) => Promise<void>;
}

const PagoContext = createContext<PagoContextType | null>(null);

export const PagoProvider = ({ children }: { children: React.ReactNode }) => {
  const [pagos, setPagos] = useState<Pago[]>([]);

  // =========================
  // Crear pago
  // =========================
  const crearPago = async (data: Partial<Pago>) => {
    const nuevo = await apiFetch<Pago>("/pago", {
      method: "POST",
      body: JSON.stringify(data),
    });

    setPagos((prev) => [nuevo, ...prev]);
    return nuevo;
  };

  // =========================
  // Obtener pagos por préstamo
  // =========================
  const obtenerPagosPorPrestamo = async (prestamo_id: string) => {
    const data = await apiFetch<Pago[]>(`/pago/prestamos/${prestamo_id}`);
    setPagos(data);
  };

  return (
    <PagoContext.Provider value={{ pagos, crearPago, obtenerPagosPorPrestamo }}>
      {children}
    </PagoContext.Provider>
  );
};

export const usePagos = () => {
  const context = useContext(PagoContext);
  if (!context) {
    throw new Error("usePagos debe usarse dentro de PagoProvider");
  }
  return context;
};