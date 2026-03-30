"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { EstadoPrestamo, Prestamo } from "@/lib/types";
import { apiFetch } from "./apiFetch";

interface PrestamoContextType {
  prestamos: Prestamo[];
  loading: boolean;

  obtenerPrestamos: () => Promise<void>;
  crearPrestamo: (data: Partial<Prestamo> | FormData) => Promise<Prestamo>;
  actualizarPrestamo: (id: string, data: Partial<Prestamo>) => Promise<void>;
  cambiarEstado: (id: string, estado: EstadoPrestamo) => Promise<void>;
}

const PrestamoContext = createContext<PrestamoContextType | null>(null);

export const PrestamoProvider = ({ children }: { children: React.ReactNode }) => {
  const [prestamos, setPrestamos] = useState<Prestamo[]>([]);
  const [loading, setLoading] = useState(true);

  // ===============================
  // Obtener préstamos
  // ===============================

  const obtenerPrestamos = async () => {
    try {
      setLoading(true);
      const data = await apiFetch<Prestamo[]>("/prestamo");
      const normalizado = data.map((p) => ({
        ...p,
        id: p.id || (p as any)._id,
      }));
      setPrestamos(normalizado);
    } catch (error) {
      console.error("Error cargando préstamos", error);
    } finally {
      setLoading(false);
    }
  };

  // ===============================
  // Crear préstamo
  // ===============================

  const crearPrestamo = async (data: any) => {
    const isFormData = data instanceof FormData;
    const nuevo = await apiFetch<Prestamo>("/prestamo", {
      method: "POST",
      body: isFormData ? data : JSON.stringify(data),
    });

    setPrestamos((prev) => [nuevo, ...prev]);

    return nuevo;
  };

  // ===============================
  // Actualizar
  // ===============================

  const actualizarPrestamo = async (id: string, data: Partial<Prestamo>) => {
    const actualizado = await apiFetch<Prestamo>(`/prestamo/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });

    setPrestamos((prev) =>
      prev.map((p) => (p._id === id ? actualizado : p))
    );
  };

  // ===============================
  // Cambiar estado
  // ===============================

  const cambiarEstado = async (id: string, estado: EstadoPrestamo) => {
    const actualizado = await apiFetch<Prestamo>(`/prestamo/${id}/estado`, {
      method: "PATCH",
      body: JSON.stringify({ estado }),
    });

    setPrestamos((prev) =>
      prev.map((p) => (p._id === id ? actualizado : p))
    );
  };

  useEffect(() => {
    obtenerPrestamos();
  }, []);

  return (
    <PrestamoContext.Provider
      value={{
        prestamos,
        loading,
        obtenerPrestamos,
        crearPrestamo,
        actualizarPrestamo,
        cambiarEstado,
      }}
    >
      {children}
    </PrestamoContext.Provider>
  );
};

export const usePrestamos = () => {
  const context = useContext(PrestamoContext);

  if (!context) {
    throw new Error("usePrestamos debe usarse dentro de PrestamoProvider");
  }

  return context;
};