"use client";

import { useState } from "react";
import { usePrestamos } from "@/lib/prestamo-context";
import Sidebar from "@/app/dashboard/components/Sidebar";
import FormPago from "@/app/pagos/componentes/form-pago";
import Modal from "@/components/ui/modal";
import { Loader2, HandCoins } from "lucide-react";

export default function PrestamosPagadosPage() {

  const { prestamos, loading, obtenerPrestamos } = usePrestamos();
  const [isModalPagarOpen, setIsModalPagarOpen] = useState(false);
  const [prestamoSeleccionado, setPrestamoSeleccionado] = useState<string | null>(null);

  const prestamosPagados = prestamos.filter(p => p.estado === 'pagado');

  return (
    <div className="flex min-h-screen bg-[#f8fafc]">

      <Sidebar />

      <main className="flex-1 p-8">
        <div className="max-w-7xl mx-auto">

          {/* HEADER */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">

            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Préstamos Pagados
              </h1>

              <p className="text-slate-500 text-sm">
                Historial de préstamos finalizados y cancelados.
              </p>
            </div>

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

            ) : prestamosPagados.length === 0 ? (

              <div className="flex flex-col items-center justify-center p-20 text-center">

                <div className="bg-slate-50 p-4 rounded-full mb-4">
                  <HandCoins className="w-10 h-10 text-slate-300" />
                </div>

                <h3 className="text-slate-900 font-semibold">
                  No hay préstamos pagados
                </h3>

                <p className="text-slate-500 text-sm max-w-xs mx-auto">
                  Aún no has registrado préstamos fully pagados.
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
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">
                        Acciones
                      </th>

                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">

                    {prestamosPagados.map((prestamo: any) => (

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

                        {/* ACCIONES */}

                        <td className="px-6 py-4 text-center">
                          <button
                            onClick={() => {
                              setPrestamoSeleccionado(prestamo.id);
                              setIsModalPagarOpen(true);
                            }}
                            className="text-xs text-slate-600 font-bold hover:text-slate-800 bg-slate-100 px-2 py-1 rounded-md cursor-pointer border border-slate-200">
                            Ver Pagos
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

      {/* MODAL VER PAGOS OPIONAL */}
      <Modal
        isOpen={isModalPagarOpen}
        onClose={() => {
          setIsModalPagarOpen(false);
          setPrestamoSeleccionado(null);
        }}
        title="Historial de Pagos"
        description="Aquí puede ver los pagos realizados."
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
