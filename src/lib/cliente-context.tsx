"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { Cliente } from "@/lib/types";
import { apiFetch } from "@/lib/apiFetch";

interface ClienteContextType {
  clientes: Cliente[];
  loading: boolean;

  obtenerClientes: () => Promise<void>;
  crearCliente: (data: Partial<Cliente>) => Promise<Cliente>;
  actualizarCliente: (id: string, data: Partial<Cliente>) => Promise<void>;
  eliminarCliente: (id: string) => Promise<void>;
}

const ClienteContext = createContext<ClienteContextType | null>(null);

export const ClienteProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {

  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);

  

  // =============================
  // Obtener clientes
  // =============================

  const obtenerClientes = async () => {
    try {
      setLoading(true);

      const data = await apiFetch<Cliente[]>("/cliente");

      setClientes(data);

    } catch (error) {
      console.error("Error cargando clientes", error);
    } finally {
      setLoading(false);
    }
  };

  // =============================
  // Crear cliente
  // =============================

  const crearCliente = async (data: Partial<Cliente>) => {

    const nuevo = await apiFetch<Cliente>("/cliente", {
      method: "POST",
      headers: {
      "Content-Type": "application/json",
    },
      body: JSON.stringify(data),
    });

    setClientes((prev) => [nuevo, ...prev]);

    return nuevo;
  };

  // =============================
  // Actualizar cliente
  // =============================

  const actualizarCliente = async (
    id: string,
    data: Partial<Cliente>
  ) => {

    const actualizado = await apiFetch<Cliente>(`/cliente/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });

    setClientes((prev) =>
      prev.map((c) => (c.id === id ? actualizado : c))
    );
  };

  // =============================
  // Eliminar cliente
  // =============================

  const eliminarCliente = async (id: string) => {

    await apiFetch(`/cliente/${id}`, {
      method: "DELETE",
    });

    setClientes((prev) =>
      prev.filter((c) => c.id !== id)
    );
  };

  // =============================
  // Cargar al iniciar
  // =============================

  useEffect(() => {
    obtenerClientes();
  }, []);
  

  return (
    <ClienteContext.Provider
      value={{
        clientes,
        loading,
        obtenerClientes,
        crearCliente,
        actualizarCliente,
        eliminarCliente,
      }}
    >
      {children}
    </ClienteContext.Provider>
  );
};

// =============================
// Hook
// =============================

export const useClientes = () => {

  const context = useContext(ClienteContext);

  if (!context) {
    throw new Error(
      "useClientes debe usarse dentro de ClienteProvider"
    );
  }

  return context;
};