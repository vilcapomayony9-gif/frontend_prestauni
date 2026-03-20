"use client";

import { useState } from "react";
import { usePrestamos } from "@/lib/prestamo-context";
import { useClientes } from "@/lib/cliente-context";
import { useGarantias } from "@/lib/garantia-context";
import Modal from "@/components/ui/modal";
import FormPrestamoCompleto from "./componentes/form-prestamo-completo";
import Sidebar from "../dashboard/components/Sidebar";
import FormPago from "../pagos/componentes/form-pago";

import { Plus, Loader2, HandCoins } from "lucide-react";

export default function PrestamosPage() {

  const { prestamos, loading, obtenerPrestamos } = usePrestamos();
  const { obtenerClientes } = useClientes();
  const { obtenerGarantias } = useGarantias();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalPagarOpen, setIsModalPagarOpen] = useState(false);
  const [prestamoSeleccionado, setPrestamoSeleccionado] = useState<string | null>(null);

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

            ) : prestamos.length === 0 ? (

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

                    {prestamos.map((prestamo: any) => (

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
                          <button
                            onClick={() => {
                              setPrestamoSeleccionado(prestamo.id);
                              setIsModalPagarOpen(true);
                            }}
                            className="text-xs text-red-600 font-bold hover:text-red-800 bg-red-50 px-2 py-1 rounded-md cursor-pointer border border-red-100">
                            Pagar
                          </button>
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

    </div>
  );
}


// BADGE ESTADO

function BadgeEstado({ estado }: { estado: string }) {

  const styles: Record<string, string> = {

    activo: "bg-emerald-50 text-emerald-700 border-emerald-100",
    pagado: "bg-blue-50 text-blue-700 border-blue-100",
    vencido: "bg-red-50 text-red-700 border-red-100",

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