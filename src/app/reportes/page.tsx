"use client";

import { useState, useEffect } from "react";
import { apiFetch } from "@/lib/apiFetch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Search, 
  Download, 
  BarChart3, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2, 
  Calendar,
  Filter
} from "lucide-react";
import { toast } from "sonner";
import * as XLSX from "xlsx";

import Sidebar from "../dashboard/components/Sidebar";
import Topbar from "../dashboard/components/Topbar";

export default function ReportesPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>({ kpis: {}, prestamos: [] });
  
  // Filtros
  const [filters, setFilters] = useState({
    fechaDesde: "",
    fechaHasta: "",
    estado: "",
    cliente: ""
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams(filters as any).toString();
      const res = await apiFetch(`/reporte?${query}`);
      setData(res);
    } catch (error: any) {
      toast.error("Error al cargar reportes");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [filters]);

  const handleFilterChange = (e: any) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const exportToExcel = () => {
    if (!data.prestamos || data.prestamos.length === 0) {
      toast.error("No hay datos para exportar");
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(data.prestamos.map((p: any) => ({
      ID: p.id,
      Cliente: p.cliente,
      Fecha: new Date(p.fecha).toLocaleDateString(),
      Monto: `S/ ${p.monto}`,
      Cuotas: p.cuotas,
      Estado: p.estado.toUpperCase()
    })));

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Reporte de Préstamos");
    
    // Generar nombre de archivo con fecha
    const fileName = `Reporte_Prestamos_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(workbook, fileName);
    toast.success("Excel generado correctamente");
  };

  const getStatusColor = (estado: string) => {
    switch (estado) {
      case "activo": return "bg-blue-100 text-blue-700 border-blue-200";
      case "en_mora": return "bg-red-100 text-red-700 border-red-200";
      case "pagado": return "bg-green-100 text-green-700 border-green-200";
      case "vencido": return "bg-orange-100 text-orange-700 border-orange-200";
      default: return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />

      <main className="flex-1 p-6 space-y-6 overflow-y-auto">
        <Topbar />

        <div className="space-y-8 animate-in fade-in duration-500">
          
          {/* HEADER */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Dashboard de Reportes</h1>
              <p className="text-slate-500 mt-1">Monitorea el rendimiento y salud de tus préstamos.</p>
            </div>
            <Button 
              onClick={exportToExcel}
              className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-200 transition-all duration-300 transform hover:scale-105"
            >
              <Download className="w-5 h-5 mr-2" />
              Exportar a Excel
            </Button>
          </div>

          {/* KPI CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <KpiCard 
              title="Total Capital Prestado" 
              value={`S/ ${data.kpis.totalCapitalPrestado || 0}`} 
              icon={<BarChart3 className="w-6 h-6 text-blue-600" />}
              bgColor="bg-blue-50"
            />
            <KpiCard 
              title="Total Intereses Ganados" 
              value={`S/ ${data.kpis.totalInteresesGanados || 0}`} 
              icon={<TrendingUp className="w-6 h-6 text-indigo-600" />}
              bgColor="bg-indigo-50"
            />
            <KpiCard 
              title="Índice de Morosidad" 
              value={`${data.kpis.indiceMorosidad || 0}%`} 
              icon={<AlertCircle className="w-6 h-6 text-rose-600" />}
              bgColor="bg-rose-50"
            />
            <KpiCard 
              title="Total Recaudado Hoy" 
              value={`S/ ${data.kpis.totalRecaudadoHoy || 0}`} 
              icon={<CheckCircle2 className="w-6 h-6 text-emerald-600" />}
              bgColor="bg-emerald-50"
            />
          </div>

          {/* FILTROS */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
            <div className="flex items-center gap-2 text-slate-700 font-semibold mb-2">
              <Filter className="w-5 h-5" />
              <h2>Filtros de Búsqueda</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase">Desde</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <Input 
                    type="date" 
                    name="fechaDesde" 
                    value={filters.fechaDesde} 
                    onChange={handleFilterChange}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase">Hasta</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <Input 
                    type="date" 
                    name="fechaHasta" 
                    value={filters.fechaHasta} 
                    onChange={handleFilterChange}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase">Estado</label>
                <select 
                  name="estado" 
                  value={filters.estado} 
                  onChange={handleFilterChange}
                  className="w-full h-10 border border-slate-200 rounded-lg px-3 bg-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="">Todos los estados</option>
                  <option value="activo">Al día (Activo)</option>
                  <option value="en_mora">En Mora</option>
                  <option value="pagado">Finalizado</option>
                  <option value="vencido">Vencido</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase">Cliente</label>
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <Input 
                    placeholder="Nombre o apellido..." 
                    name="cliente" 
                    value={filters.cliente} 
                    onChange={handleFilterChange}
                    className="pl-10"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* TABLA */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">ID</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Cliente</th>
                    <th className="px-6 py-4 text-xs font-bold text-xs font-bold text-slate-500 uppercase tracking-wider">Fecha Préstamo</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Monto</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Cuotas</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                        <div className="flex flex-col items-center gap-2">
                           <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                           <span>Cargando datos...</span>
                        </div>
                      </td>
                    </tr>
                  ) : data.prestamos.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                        No se encontraron préstamos con los filtros seleccionados.
                      </td>
                    </tr>
                  ) : (
                    data.prestamos.map((p: any) => (
                      <tr key={p._id} className="hover:bg-slate-50 transition-colors group">
                        <td className="px-6 py-4 text-sm font-medium text-slate-900">{p.id}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">{p.cliente}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">{new Date(p.fecha).toLocaleDateString()}</td>
                        <td className="px-6 py-4 text-sm font-semibold text-slate-900">S/ {p.monto}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">{p.cuotas}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${getStatusColor(p.estado)} uppercase tracking-tight`}>
                            {p.estado === "en_mora" ? "En Mora" : p.estado === "pagado" ? "Finalizado" : p.estado}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

function KpiCard({ title, value, icon, bgColor }: any) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-start justify-between group hover:shadow-md transition-all duration-300">
      <div className="space-y-2">
        <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">{title}</p>
        <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
      </div>
      <div className={`p-3 rounded-xl ${bgColor} group-hover:scale-110 transition-transform duration-300`}>
        {icon}
      </div>
    </div>
  );
}
