"use client";

import { useEffect, useMemo, useState } from "react";

import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import StatCard from "./components/StatCard";
import LoanAlerts from "./components/LoanAlerts";
import PrestamosRecientes from "./components/LoanRecents";
import PayRecents from "./components/PayRecents";

import { PrestamoConRelaciones, Cliente } from "@/lib/types";
import { apiFetch } from "@/lib/apiFetch";

export default function Dashboard() {

  const [prestamos, setPrestamos] = useState<PrestamoConRelaciones[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPrestamos() {
      try {
        const dataPrestamos = await apiFetch<any[]>("/prestamo");
        const dataPagos = await apiFetch<any[]>("/pago");
        
        const prestamosMapeados = dataPrestamos.map(p => ({
          ...p,
          pagos: dataPagos.filter(pago => 
            String(pago.prestamo_id?._id || pago.prestamo_id) === String(p._id || p.id)
          ),
          cliente: p.cliente_id,
          garantia: p.garantia_id
        }));
        
        setPrestamos(prestamosMapeados);
      } catch (error) {
        console.error("Error cargando préstamos", error);
      } finally {
        setLoading(false);
      }
    }

    fetchPrestamos();
  }, []);

  const [clientes, setClientes] = useState<Cliente[]>([]);
  useEffect(() => {
    async function fetchClientes() {
      try {
        const data = await apiFetch<Cliente[]>("/cliente");
        setClientes(data);
      } catch (error) {
        console.error("Error cargando clientes", error);
      } finally {
        setLoading(false);
      }
    }

    fetchClientes();
  }, []);



  /* ===============================
     CALCULOS FINANCIEROS
  =============================== */

const stats = useMemo(() => {
  
  const totalClientes = new Set(
    prestamos.map(p => p.cliente_id?._id)
  ).size;

  const prestamosActivos = prestamos.filter(
    p => p.estado === "activo"
  ).length;

  const totalPrestado = prestamos.reduce(
    (sum, p) => sum + p.monto_prestado,
    0
  );

  const totalPagos = prestamos
    .flatMap(p => p.pagos || [])
    .reduce((sum, pago) => sum + pago.monto_pagado, 0);

  const pendiente = prestamos.reduce((sum, p) => {

    const pagado = (p.pagos || []).reduce(
      (s, pago) => s + pago.monto_pagado,
      0
    );

    return sum + (p.monto_total - pagado);

  }, 0);

  const vencidos = prestamos.filter(p => {
    const hoy = new Date();
    return new Date(p.fecha_vencimiento) < hoy &&
      p.estado === "activo";
  }).length;

  return {
    totalClientes,
    prestamosActivos,
    totalPrestado,
    totalPagos,
    pendiente,
    vencidos
  };

}, [prestamos]);

  /* ===============================
     LOADING
  =============================== */

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-gray-500">Cargando dashboard...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-100">

      <Sidebar />

      <main className="flex-1 p-6 space-y-6">

        <Topbar />

        {/* ===============================
           STATS
        =============================== */}

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6">

          <StatCard
            title="Clientes"
            value= {stats.totalClientes}
            change=""
            
          />

          <StatCard
            title="Préstamos Activos"
            value={stats.prestamosActivos}
            change=""
            negative={false}
          />

          <StatCard
            title="Total Prestado"
            value={`S/ ${stats.totalPrestado.toFixed(2)}`}
            change=""
            negative={false}
          />

          <StatCard
            title="Total Recaudado"
            value={`S/ ${stats.totalPagos.toFixed(2)}`}
            change=""
            negative={false}
          />

          <StatCard
            title="Pendiente"
            value={`S/ ${stats.pendiente.toFixed(2)}`}
            change=""
            negative
          />

          <StatCard
            title="Préstamos Vencidos"
            value={stats.vencidos.toString()}
            change=""
            negative
          />

        </div>

        {/* ===============================
           WIDGETS
        =============================== */}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          <PrestamosRecientes prestamos={prestamos} />

          <PayRecents prestamos={prestamos} />

          <LoanAlerts prestamos={prestamos} />

        </div>

      </main>

    </div>
  );
}