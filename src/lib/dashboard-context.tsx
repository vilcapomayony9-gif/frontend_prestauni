"use client";

import React from "react";  
import { createContext, useContext, useState, useEffect } from "react";
import { PrestamoConRelaciones, Cliente } from "./types";
import { apiFetch } from "./apiFetch";

interface DashboardContextType {
    prestamos: PrestamoConRelaciones[];
    clientes: Cliente[];
    loading: boolean;
    obtenerPrestamos: () => Promise<void>;
    obtenerClientes: () => Promise<void>;
}

// ==============================
// Crear Contexto
// ==============================

const DashboardContext = createContext<DashboardContextType | null>(null);


// ==============================
// Provider
// ==============================

export const DashboardProvider = ({ children }: { children: React.ReactNode }) => {
    const [prestamos, setPrestamos] = useState<PrestamoConRelaciones[]>([]);
    const [clientes, setClientes] = useState<Cliente[]>([]);
    const [loading, setLoading] = useState(true);
    

    // =======================================
    // Obtener prestamos
    // =======================================

    const obtenerPrestamos = async (): Promise<void> => {
        try {
            const data = await apiFetch<PrestamoConRelaciones[]>("/prestamo");
            setPrestamos(data);
        } catch (error) {
            console.error("Error cargando prestamos", error);
        } finally {
            setLoading(false);
        }
    };

    // =======================================
    // Obtener clientes
    // =======================================

    const obtenerClientes = async (): Promise<void> => {
        try {
            const data = await apiFetch<Cliente[]>("/cliente");
            setClientes(data);
        } catch (error) {
            console.error("Error cargando clientes", error);
        } finally {
            setLoading(false);
        }
    };

    

    // =======================================
    // Cargar al iniciar
    // =======================================
    useEffect(() => {
        obtenerPrestamos();
        obtenerClientes();
    }, []);

    return (
        <DashboardContext.Provider
        value={{
            prestamos,
            clientes,
            loading,
            obtenerPrestamos,
            obtenerClientes,
           
        }}
        >
            {children}
        </DashboardContext.Provider>
    );
};


// ==============================
// Hook
// ==============================

export const useDashboard = () => {
    const context = useContext(DashboardContext);
    if (!context) {
        throw new Error("useDashboard debe usarse dentro de DashboardProvider");
    }
    return context;
};