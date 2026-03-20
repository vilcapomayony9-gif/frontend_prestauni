"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { apiFetch } from "@/lib/apiFetch";

export interface Contrato {
  _id: string;
  id?: string;
  prestamo_id: any;
  numero_contrato: string;
  fecha_firma: string;
  interes: string;
  penalidad_mora: string;
  dias_gracia: number;
  clausula_garantia: string;
  firmado_usuario: boolean;
  archivo_pdf: string;
  createdAt: string;
}

interface ContratoContextType {
  contratos: Contrato[];
  loading: boolean;
  obtenerContratos: () => Promise<void>;
  firmarContrato: (id: string) => Promise<void>;
  eliminarContrato: (id: string) => Promise<void>;
}

const ContratoContext = createContext<ContratoContextType | null>(null);

export const ContratoProvider = ({ children }: { children: React.ReactNode }) => {
  const [contratos, setContratos] = useState<Contrato[]>([]);
  const [loading, setLoading] = useState(true);

  // Obtener
  const obtenerContratos = async () => {
    try {
      setLoading(true);
      const data = await apiFetch<Contrato[]>("/contrato");
      setContratos(data);
    } catch (error) {
      console.error("Error cargando contratos", error);
    } finally {
      setLoading(false);
    }
  };

  // Firmar
  const firmarContrato = async (id: string) => {
    const res = await apiFetch<any>(`/contrato/${id}/firmar`, { method: "PATCH" });
    setContratos((prev) => prev.map((c) => (c._id === id || c.id === id ? res.contrato : c)));
  };

  // Eliminar
  const eliminarContrato = async (id: string) => {
    await apiFetch(`/contrato/${id}`, { method: "DELETE" });
    setContratos((prev) => prev.filter((c) => c._id !== id && c.id !== id));
  };

  useEffect(() => {
    obtenerContratos();
  }, []);

  return (
    <ContratoContext.Provider value={{ contratos, loading, obtenerContratos, firmarContrato, eliminarContrato }}>
      {children}
    </ContratoContext.Provider>
  );
};

export const useContratos = () => {
  const context = useContext(ContratoContext);
  if (!context) {
    throw new Error("useContratos debe usarse dentro de ContratoProvider");
  }
  return context;
};
