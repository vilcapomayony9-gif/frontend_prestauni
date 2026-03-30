"use client";

import { useState } from "react";
import { usePrestamos } from "@/lib/prestamo-context";
import { useClientes } from "@/lib/cliente-context";
import { useGarantias } from "@/lib/garantia-context";
import Modal from "@/components/ui/modal";
import FormPrestamoCompleto from "./componentes/form-prestamo-completo";
import Sidebar from "../dashboard/components/Sidebar";
import FormPago from "../pagos/componentes/form-pago";
import ListaPagos from "./componentes/lista-pagos";
import CronogramaPagos from "./componentes/cronograma-pagos";

import { Plus, Loader2, HandCoins, Info, History, CalendarDays } from "lucide-react";

export default function PrestamosPage() {

  const { prestamos, loading, obtenerPrestamos } = usePrestamos();
  const { obtenerClientes } = useClientes();
  const { obtenerGarantias } = useGarantias();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalPagarOpen, setIsModalPagarOpen] = useState(false);
  const [isModalInfoOpen, setIsModalInfoOpen] = useState(false);
  const [prestamoSeleccionado, setPrestamoSeleccionado] = useState<string | null>(null);
  const [prestamoInfoSeleccionado, setPrestamoInfoSeleccionado] = useState<any | null>(null);
  const [activeTab, setActiveTab] = useState<"detalles" | "cronograma" | "pagos">("detalles");

  const prestamosActivos = prestamos.filter(p => p.estado !== 'pagado');

  const handleSuccess = async () => {
    setIsModalOpen(false);
    await obtenerPrestamos();
    await obtenerClientes();
    await obtenerGarantias();
  };

  return (
    <div className="flex min-h-screen bg-[#f8fafc]">

      <Sidebar />

      <main className="flex-1 p-8">
        <div className="max-w-7xl mx-auto">

          {/* HEADER */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">

            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Gestión de Préstamos
              </h1>

              <p className="text-slate-500 text-sm">
                Administra los préstamos registrados en el sistema.
              </p>
            </div>

            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl shadow-sm font-medium text-sm"
            >
              <Plus className="w-4 h-4" />
              Nuevo Préstamo + Contrato
            </button>

          </div>

          {/* TABLA */}

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

            {loading ? (

              <div className="flex flex-col items-center justify-center p-20 text-slate-400">
                <Loader2 className="w-8 h-8 animate-spin mb-2 text-blue-500" />
                <p className="text-sm font-medium">
                  Cargando préstamos...
                </p>
              </div>

            ) : prestamosActivos.length === 0 ? (

              <div className="flex flex-col items-center justify-center p-20 text-center">

                <div className="bg-slate-50 p-4 rounded-full mb-4">
                  <HandCoins className="w-10 h-10 text-slate-300" />
                </div>

                <h3 className="text-slate-900 font-semibold">
                  No hay préstamos
                </h3>

                <p className="text-slate-500 text-sm max-w-xs mx-auto">
                  Aún no has registrado ningún préstamo.
                </p>

              </div>

            ) : (

              <div className="overflow-x-auto">

                <table className="min-w-full">

                  <thead>
                    <tr className="bg-slate-50">

                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">
                        Código
                      </th>

                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">
                        Cliente
                      </th>

                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">
                        Garantía
                      </th>

                      <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase">
                        Monto
                      </th>

                      <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase">
                        Total
                      </th>

                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">
                        Estado
                      </th>
                      <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase">
                        Interés
                      </th>
                      <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase">
                        Mora
                      </th>
                      <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase">
                        Días atraso
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">
                        Acciones
                      </th>

                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">

                    {prestamosActivos.map((prestamo: any) => (

                      <tr
                        key={prestamo.id || prestamo._id}
                        className="hover:bg-blue-50/30 transition-colors"
                      >
                        {/* CODIGO */}
                        <td className="px-6 py-4">
                          <span className="text-sm font-medium text-slate-900">
                            {prestamo.codigo_prestamo}
                          </span>
                        </td>
                        {/* CLIENTE */}

                        <td className="px-6 py-4">
                          <span className="text-sm font-medium text-slate-900">
                            {prestamo.cliente_id.nombres} {prestamo.cliente_id.apellidos}
                          </span>
                        </td>

                        {/* GARANTIA */}

                        <td className="px-6 py-4">

                          <div className="flex flex-col">

                            <span className="text-sm font-medium text-slate-900">
                              {prestamo.garantia_id?.codigo_articulo}
                            </span>

                            <span className="text-sm font-medium text-slate-900">
                              {prestamo.garantia_id?.tipo}
                            </span>

                            <span className="text-xs text-slate-500 text-center">
                              {prestamo.garantia_id?.marca} 
                              {prestamo.garantia_id?.modelo}
                            </span>

                          </div>

                        </td>

                        {/* MONTO */}

                        <td className="px-6 py-4 text-right">

                          <span className="text-sm font-bold text-slate-900">
                            S/ {Number(prestamo.monto_prestado).toFixed(2)}
                          </span>

                        </td>

                        {/* TOTAL */}

                        <td className="px-6 py-4 text-right">

                          <span className="text-sm font-bold text-blue-600">
                            S/ {Number(prestamo.monto_total).toFixed(2)}
                          </span>

                        </td>

                        {/* ESTADO */}

                        <td className="px-6 py-4">
                          <span className="text-sm font-bold text-slate-900 bg-slate-50 px-2 py-1 rounded-md">
                            <BadgeEstado estado={prestamo.estado} />
                          </span>
                        </td>

                        {/* INTERES */}

                        <td className="px-6 py-4 text-right">
                          <span className="text-sm font-bold text-slate-900">
                            S/ {prestamo.interes_generado}
                          </span>
                        </td>

                        {/* MORA  */}

                        <td className="px-6 py-4 text-right">
                          <span className="text-sm font-bold text-red-600">
                            S/ {prestamo.monto_mora}
                          </span>
                        </td>

                        {/* DIAS ATRASO */}

                        <td className="px-6 py-4 text-right">
                          <span className="text-sm font-bold text-red-600 bg-red-50 px-2 py-1 rounded-md">
                            {prestamo.dias_atraso}
                          </span>
                        </td>

                        {/* ACCIONES */}

                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center gap-2 justify-center">
                            <button
                              onClick={() => {
                                setPrestamoInfoSeleccionado(prestamo);
                                setIsModalInfoOpen(true);
                              }}
                              className="text-xs text-blue-600 font-bold hover:text-blue-800 bg-blue-50 px-2 py-1 rounded-md cursor-pointer border border-blue-100"
                              title="Ver detalles y evidencia"
                            >
                              Info
                            </button>
                            <button
                               onClick={() => {
                                 setPrestamoSeleccionado(prestamo.id || prestamo._id);
                                 setIsModalPagarOpen(true);
                               }}
                               className="text-xs text-red-600 font-bold hover:text-red-800 bg-red-50 px-2 py-1 rounded-md cursor-pointer border border-red-100"
                               title="Registrar nuevo pago"
                             >
                              Pagar
                            </button>
                            <button
                               onClick={() => {
                                 setPrestamoInfoSeleccionado(prestamo);
                                 setIsModalInfoOpen(true);
                               }}
                               className="text-xs text-emerald-600 font-bold hover:text-emerald-800 bg-emerald-50 px-2 py-1 rounded-md cursor-pointer border border-emerald-100"
                               title="Ver historial de pagos y comprobantes"
                             >
                              Pagos
                            </button>
                          </div>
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
        title="Registro Completo de Préstamo"
        description="Crea el cliente, la garantía y el préstamo para emitir el contrato PDF."
        size="lg"
      >
        <FormPrestamoCompleto onSuccess={handleSuccess} onClose={() => setIsModalOpen(false)} />
      </Modal>

      {/* MODAL PAGAR */}

      <Modal
        isOpen={isModalPagarOpen}
        onClose={() => {
          setIsModalPagarOpen(false);
          setPrestamoSeleccionado(null);
        }}
        title="Registrar Pago"
        description="Registra un pago para el préstamo seleccionado."
        size="lg"
      >
        {prestamoSeleccionado && (
          <FormPago
            prestamo_id={prestamoSeleccionado}
            onSuccess={async () => {
              setIsModalPagarOpen(false);
              setPrestamoSeleccionado(null);
              await obtenerPrestamos();
            }}
          />
        )}
      </Modal>

      {/* MODAL INFO / EVIDENCIA */}
      <Modal
        isOpen={isModalInfoOpen}
        onClose={() => {
          setIsModalInfoOpen(false);
          setPrestamoInfoSeleccionado(null);
          setActiveTab("detalles");
        }}
        title="Detalles y Pagos del Préstamo"
        description="Información detallada sobre la garantía, evidencia y el historial de pagos realizados."
        size="lg"
      >
        {prestamoInfoSeleccionado && (
          <div className="space-y-6">
            {/* TABS HEADER */}
            <div className="flex border-b border-slate-200">
              <button
                onClick={() => setActiveTab("detalles")}
                className={`flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all border-b-2 ${
                  activeTab === "detalles" 
                  ? "border-blue-600 text-blue-600 bg-blue-50/50" 
                  : "border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Info className="w-4 h-4" />
                Detalles y Garantía
              </button>
              <button
                onClick={() => setActiveTab("cronograma")}
                className={`flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all border-b-2 ${
                  activeTab === "cronograma" 
                  ? "border-blue-600 text-blue-600 bg-blue-50/50" 
                  : "border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                }`}
              >
                <CalendarDays className="w-4 h-4" />
                Cronograma
              </button>
              <button
                onClick={() => setActiveTab("pagos")}
                className={`flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all border-b-2 ${
                  activeTab === "pagos" 
                  ? "border-blue-600 text-blue-600 bg-blue-50/50" 
                  : "border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                }`}
              >
                <History className="w-4 h-4" />
                Historial de Pagos
              </button>
            </div>

            {/* TAB CONTENT */}
            <div className="mt-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
              {activeTab === "detalles" && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 divide-x divide-slate-100">
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold text-slate-800 border-b pb-2 mb-4">Evidencia de Garantía</h3>
                    {prestamoInfoSeleccionado?.garantia_id?.imagen_evidencia ? (
                        <img 
                          src={prestamoInfoSeleccionado?.garantia_id?.imagen_evidencia} 
                          alt="Evidencia" 
                          className="w-full h-auto rounded-xl object-cover shadow-sm border border-slate-200 mb-4" 
                        />
                    ) : (
                        <div className="bg-slate-100 p-8 rounded-lg text-center text-slate-500 text-sm font-medium mb-4 italic">
                          No hay foto de evidencia registrada.
                        </div>
                    )}
                  </div>
                  
                  <div className="pl-8 space-y-6">
                    <h3 className="text-sm font-bold text-slate-800 border-b pb-2 mb-4 italic">Información Complementaria</h3>
                    <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-5 rounded-xl border border-slate-100 italic">
                      <div>
                          <span className="font-bold text-slate-400 uppercase text-[9px] block mb-1">Cliente</span>
                          <span className="text-slate-800 font-semibold">{prestamoInfoSeleccionado.cliente_id.nombres} {prestamoInfoSeleccionado.cliente_id.apellidos}</span>
                      </div>
                      <div>
                          <span className="font-bold text-slate-400 uppercase text-[9px] block mb-1">Garantía</span>
                          <span className="text-slate-800 font-semibold">{prestamoInfoSeleccionado.garantia_id?.tipo} {prestamoInfoSeleccionado.garantia_id?.marca}</span>
                      </div>
                      <div>
                          <span className="font-bold text-slate-400 uppercase text-[9px] block mb-1">Modelo / Serie</span>
                          <span className="text-slate-800 font-semibold">{prestamoInfoSeleccionado.garantia_id?.modelo || "-"} / {prestamoInfoSeleccionado.garantia_id?.serie || "-"}</span>
                      </div>
                      <div>
                          <span className="font-bold text-slate-400 uppercase text-[9px] block mb-1">Valor Estimado</span>
                          <span className="text-slate-800 font-semibold">S/ {prestamoInfoSeleccionado.garantia_id?.valor_estimado.toFixed(2)}</span>
                      </div>
                      <div>
                          <span className="font-bold text-slate-400 uppercase text-[9px] block mb-1">Estado Físico</span>
                          <span className="text-slate-800 font-semibold">{prestamoInfoSeleccionado.garantia_id?.estado_fisico}</span>
                      </div>
                      <div>
                          <span className="font-bold text-slate-400 uppercase text-[9px] block mb-1">Accesorios</span>
                          <span className="text-slate-800 font-semibold">{prestamoInfoSeleccionado.garantia_id?.accesorios?.join(", ") || "-"}</span>
                      </div>
                    </div>

                    <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 italic">
                      <p className="text-[11px] text-blue-700 leading-relaxed font-medium">
                        <strong>Nota:</strong> Al finalizar el pago total, la garantía pasará automáticamente al estado de "Disponible".
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "cronograma" && (
                <CronogramaPagos cuotas={prestamoInfoSeleccionado.cuotas} />
              )}

              {activeTab === "pagos" && (
                <ListaPagos prestamo_id={prestamoInfoSeleccionado.id || prestamoInfoSeleccionado._id} />
              )}
            </div>
          </div>
        )}
      </Modal>

    </div>
  );
}


// BADGE ESTADO

function BadgeEstado({ estado }: { estado: string }) {

  const styles: Record<string, string> = {

    activo: "bg-emerald-50 text-emerald-700 border-emerald-100",
    pagado: "bg-blue-50 text-blue-700 border-blue-100",
    vencido: "bg-red-50 text-red-700 border-red-100",
    en_mora: "bg-red-100 text-red-800 border-red-300",

  };

  const currentStyle =
    styles[estado?.toLowerCase()] ||
    "bg-slate-50 text-slate-600 border-slate-100";

  return (
    <span
      className={`capitalize px-2.5 py-1 text-xs font-bold rounded-lg border ${currentStyle}`}
    >
      {estado}
    </span>
  );
}