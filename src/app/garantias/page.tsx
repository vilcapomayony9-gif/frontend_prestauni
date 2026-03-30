"use client";

import { useState } from "react";
import { useGarantias } from "@/lib/garantia-context";
import Modal from "@/components/ui/modal";
import FormArticulo from "./componentes/form-garantia";
import Sidebar from "../dashboard/components/Sidebar";
import { Plus, Package, Loader2 } from "lucide-react"; // Usando Lucide para iconos consistentes

export default function GarantiasPage() {
  const { garantias, loading, obtenerGarantias } = useGarantias();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleSuccess = async () => {
    setIsModalOpen(false);
    await obtenerGarantias();
  };


  return (
    <div className="flex min-h-screen bg-[#f8fafc]">
      {/* SIDEBAR FIJO */}
      <Sidebar />

      <main className="flex-1 p-8">
        <div className="max-w-7xl mx-auto">
          
          {/* HEADER SECCIÓN */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                Gestión de Artículos
              </h1>
              <p className="text-slate-500 text-sm">
                Registra, monitorea y administra el inventario de garantías.
              </p>
            </div>

            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white px-5 py-2.5 rounded-xl transition-all shadow-sm shadow-blue-200 font-medium text-sm"
            >
              <Plus className="w-4 h-4" />
              Nuevo Artículo
            </button>
          </div>

          {/* CONTENEDOR DE TABLA */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {loading ? (
              <div className="flex flex-col items-center justify-center p-20 text-slate-400">
                <Loader2 className="w-8 h-8 animate-spin mb-2 text-blue-500" />
                <p className="text-sm font-medium">Sincronizando inventario...</p>
              </div>
            ) : garantias.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-20 text-center">
                <div className="bg-slate-50 p-4 rounded-full mb-4">
                  <Package className="w-10 h-10 text-slate-300" />
                </div>
                <h3 className="text-slate-900 font-semibold">No hay artículos</h3>
                <p className="text-slate-500 text-sm max-w-xs mx-auto">
                  Aún no has registrado ninguna garantía. Comienza agregando una nueva.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full border-separate border-spacing-0">
                  <thead>
                    <tr className="bg-slate-50/50">
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider border-bottom border-slate-100">Tipo</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider border-bottom border-slate-100">Foto</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider border-bottom border-slate-100">Detalles</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider border-bottom border-slate-100">Nº Serie</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider border-bottom border-slate-100">Estado de Inventario</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider border-bottom border-slate-100">Estado Físico</th>
                      <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider border-bottom border-slate-100">Valor Estimado</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {garantias.map((garantia) => (
                      <tr key={`${garantia.id}-${garantia.serie}`} className="hover:bg-blue-50/30 transition-colors group">
                        <td className="px-6 py-4">
                          <span className="text-sm font-semibold text-slate-700">{garantia.tipo}</span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col">
                            <span className="text-sm font-medium text-slate-900">{garantia.marca}</span>
                            <span className="text-xs text-slate-500">{garantia.modelo}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {garantia.imagen_evidencia ? (
                            <img src={garantia?.imagen_evidencia} alt="Foto" className="w-16 h-16 object-cover rounded-lg shadow-sm border border-slate-200" />
                          ) : (
                            <span className="text-[10px] text-slate-400 italic px-2 py-1 bg-slate-50 rounded-md">Sin foto</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <code className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded">
                            {garantia.serie}
                          </code>
                        </td>
                        <td className="px-6 py-4">
                          <BadgeEstado estado={garantia.estado_inventario} />
                        </td>
                        <td className="px-6 py-4">
                          <BadgeEstado estado={garantia.estado_fisico} />
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className="text-sm font-bold text-slate-900">
                            S/ {Number(garantia.valor_estimado).toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Registrar Nuevo Artículo"
        description="Asegúrate de verificar el estado físico antes de registrar."
        size="lg"
      >
        <FormArticulo onSuccess={handleSuccess} />
      </Modal>
    </div>
  );
}

// Sub-componente para Badges (Mantiene el código limpio)
  function BadgeEstado({ estado }: { estado?: string }) {

    const styles: Record<string, string> = {
      disponible: "bg-emerald-50 text-emerald-700 border-emerald-100",
      prestado: "bg-amber-50 text-amber-700 border-amber-100",
      retenido: "bg-rose-50 text-rose-700 border-rose-100",
    };

    const currentStyle =
      styles[(estado || "").toLowerCase()] ||
      "bg-slate-50 text-slate-600 border-slate-100";

    return (
      <span className={`capitalize px-2.5 py-1 text-xs font-bold rounded-lg border ${currentStyle}`}>
        {estado || "Sin estado"}
      </span>
    );
}
