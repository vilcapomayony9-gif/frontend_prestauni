"use client";

import { useMemo, useState } from "react";
import { useContratos } from "@/lib/contrato-context";
import Sidebar from "../dashboard/components/Sidebar";
import { CopyIcon, Loader2, FileText, Download, Search } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";

export default function ContratosPage() {
  const { contratos, loading } = useContratos();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredContratos = useMemo(() => {
    return contratos.filter((contrato: any) => {
      const prestamo = contrato.prestamo_id || {};
      const cliente = prestamo.cliente_id || {};
      
      const search = searchTerm.toLowerCase();
      
      const matchNumero = contrato.numero_contrato.toLowerCase().includes(search);
      const matchNombres = cliente.nombres?.toLowerCase().includes(search);
      const matchApellidos = cliente.apellidos?.toLowerCase().includes(search);
      const matchDni = cliente.dni?.toLowerCase().includes(search);

      return matchNumero || matchNombres || matchApellidos || matchDni;
    });
  }, [contratos, searchTerm]);

  return (
    <div className="flex min-h-screen bg-[#f8fafc]">
      <Sidebar />

      <main className="flex-1 p-8">
        <div className="max-w-7xl mx-auto">
          {/* HEADER */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Archivo de Contratos PDF
              </h1>
              <p className="text-slate-500 text-sm">
                Visualiza y descarga los contratos de préstamo generados por el sistema.
              </p>
            </div>

            <div className="w-full md:w-80">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="Buscar contrato, cliente o DNI..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 h-11 border-slate-200 bg-white shadow-sm focus:ring-blue-500 rounded-xl"
                />
              </div>
            </div>
          </div>

          {/* TABLA */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {loading ? (
              <div className="flex flex-col items-center justify-center p-20 text-slate-400">
                <Loader2 className="w-8 h-8 animate-spin mb-2 text-blue-500" />
                <p className="text-sm font-medium">Cargando contratos...</p>
              </div>
            ) : contratos.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-20 text-center">
                <div className="bg-slate-50 p-4 rounded-full mb-4">
                  <CopyIcon className="w-10 h-10 text-slate-300" />
                </div>
                <h3 className="text-slate-900 font-semibold">No hay contratos</h3>
                <p className="text-slate-500 text-sm max-w-xs mx-auto">
                  Utiliza el botón "Nuevo Préstamo + Contrato" en la vista de Préstamos para generar uno.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">
                        N° Contrato
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">
                        Cliente
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">
                        Garantía Vinculada
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">
                        Fecha Generación
                      </th>
                      <th className="px-6 py-4 text-center text-xs font-bold text-slate-500 uppercase">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredContratos.map((contrato: any, index: number) => {
                      // El backend populatea prestamo_id que a su vez populatea cliente_id y garantia_id
                      const prestamo = contrato.prestamo_id || {};
                      const cliente = prestamo.cliente_id || {};
                      const garantia = prestamo.garantia_id || {};

                      return (
                        <tr key={contrato._id || contrato.id || index} className="hover:bg-blue-50/30 transition-colors">
                          <td className="px-6 py-4">
                            <span className="text-sm font-bold text-slate-900 bg-slate-100 px-2 py-1 rounded">
                              {contrato.numero_contrato}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-col">
                              <span className="text-sm font-medium text-slate-900">
                                {cliente.nombres} {cliente.apellidos}
                              </span>
                              <span className="text-xs text-slate-500">DNI: {cliente.dni}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-col">
                              <span className="text-sm font-medium text-slate-900">
                                {garantia.tipo ? `${garantia.tipo} - ${garantia.marca}` : "N/A"}
                              </span>
                              <span className="text-xs text-slate-500">SN: {garantia.serie}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm text-slate-600">
                              {new Date(contrato.fecha_firma).toLocaleDateString()}
                              
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            {contrato.archivo_pdf ? (
                              <a
                                href={contrato.archivo_pdf}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 text-xs text-blue-700 font-bold hover:text-blue-900 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-md transition"
                              >
                                <FileText className="w-4 h-4" />
                                Ver PDF
                              </a>
                            ) : (
                              <span className="text-xs text-slate-400">Sin archivo</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
