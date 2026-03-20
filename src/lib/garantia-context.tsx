"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { Garantia, EstadoInventario } from "@/lib/types";
import { apiFetch } from "@/lib/apiFetch";

// ==============================
// Tipos del Contexto
// ==============================

interface GarantiaContextType {
  garantias: Garantia[];
  loading: boolean;

  obtenerGarantias: () => Promise<void>;
  obtenerDisponibles: () => Promise<Garantia[]>;

  crearGarantia: (data: Partial<Garantia>) => Promise<Garantia>;
  actualizarGarantia: (id: string, data: Partial<Garantia>) => Promise<void>;
  cambiarEstado: (id: string, estado: EstadoInventario) => Promise<void>;
  eliminarGarantia: (id: string) => Promise<void>;
}

// ==============================
// Crear Contexto
// ==============================

const GarantiaContext = createContext<GarantiaContextType | null>(null);

// ==============================
// Provider
// ==============================

export const GarantiaProvider = ({ children }: { children: React.ReactNode }) => {
  const [garantias, setGarantias] = useState<Garantia[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // =======================================
  // Obtener todas
  // =======================================

  const obtenerGarantias = async (): Promise<void> => {
    try {
      setLoading(true);
      const data = await apiFetch<Garantia[]>("/garantia");
      setGarantias(data);
    } catch (error) {
      console.error("Error cargando garantías:", error);
    } finally {
      setLoading(false);
    }
  };

  // =======================================
  // Solo disponibles
  // =======================================

  const obtenerDisponibles = async (): Promise<Garantia[]> => {
    try {
      return await apiFetch<Garantia[]>("/garantia?estado=disponible");
    } catch (error) {
      console.error("Error obteniendo disponibles:", error);
      return [];
    }
  };

  // =======================================
  // Crear
  // =======================================

const crearGarantia = async (data: Partial<Garantia>): Promise<Garantia> => {
  try {

    const nueva = await apiFetch<Garantia>("/garantia", {
      method: "POST",
      body: JSON.stringify(data),
    });

    setGarantias(prev => [nueva, ...prev]);

    return nueva;

  } catch (error) {

    console.error("Error al crear garantía:", error);
    throw error;

  }
};

  // =======================================
  // Actualizar
  // =======================================

  const actualizarGarantia = async (id: string, data: Partial<Garantia>): Promise<void> => {
    const actualizada = await apiFetch<Garantia>(`/garantia/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });

    setGarantias(prev =>
      prev.map(g => (g.id === id ? actualizada : g))
    );
  };

  // =======================================
  // Cambiar estado
  // =======================================

  const cambiarEstado = async (id: string, estado: EstadoInventario): Promise<void> => {
    const actualizada = await apiFetch<Garantia>(`/garantia/${id}/estado`, {
      method: "PATCH",
      body: JSON.stringify({ estado }),
    });

    setGarantias(prev =>
      prev.map(g => (g.id === id ? actualizada : g))
    );
  };

  // =======================================
  // Eliminar
  // =======================================

  const eliminarGarantia = async (id: string): Promise<void> => {
    await apiFetch<void>(`/garantia/${id}`, {
      method: "DELETE",
    });

    setGarantias(prev => prev.filter(g => g.id !== id));
  };

  // cargar al iniciar
  useEffect(() => {
    obtenerGarantias();
  }, []);

  return (
    <GarantiaContext.Provider
      value={{
        garantias,
        loading,
        obtenerGarantias,
        obtenerDisponibles,
        crearGarantia,
        actualizarGarantia,
        cambiarEstado,
        eliminarGarantia,
        
      }}
    >
      {children}
    </GarantiaContext.Provider>
  );
};

// ==============================
// Hook
// ==============================

export const useGarantias = () => {
  const context = useContext(GarantiaContext);
  if (!context) {
    throw new Error("useGarantias debe usarse dentro de GarantiaProvider");
  }
  return context;
};
