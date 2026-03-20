"use client";

import { useState } from "react";
import { useClientes } from "@/lib/cliente-context";
import Modal from "@/components/ui/modal";
import FormCliente from "./componentes/form-clientes";
import Sidebar from "../dashboard/components/Sidebar";
import { Plus, Loader2, Users } from "lucide-react";

export default function ClientesPage() {

  const { clientes, loading, obtenerClientes, eliminarCliente } = useClientes();

  const [isModalOpen, setIsModalOpen] = useState(false);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const [selectedCliente, setSelectedCliente] = useState<any>(null);

  // Estado para la búsqueda
  const [search, setSearch] = useState("");

  const filteredClientes = clientes.filter((cliente: any) => {

    const nombreCompleto =
      `${cliente.nombres} ${cliente.apellidos}`.toLowerCase();

    return (
      nombreCompleto.includes(search.toLowerCase()) ||
      cliente.dni.includes(search)
    );
  });

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
  };
// Paginación
  const [currentPage, setCurrentPage] = useState(1);
  const clientesPorPagina = 5;

  const indexLast = currentPage * clientesPorPagina;
const indexFirst = indexLast - clientesPorPagina;

  const clientesPaginados =
    filteredClientes.slice(indexFirst, indexLast);

  const totalPages =
    Math.ceil(filteredClientes.length / clientesPorPagina);

    // Manejo de éxito
  const handleSuccess = async () => {
    setIsModalOpen(false);
    await obtenerClientes();
  };

  // Manejo de edición
  const handleEdit = (cliente: any) => {
    setSelectedCliente(cliente);
    setIsEditModalOpen(true);
  };

  // Manejo de confirmación de eliminación
  const handleDeleteConfirm = (cliente: any) => {
    setSelectedCliente(cliente);
    setIsDeleteModalOpen(true);
  };

  // Manejo de eliminación
  const handleDelete = async () => {
    if (!selectedCliente) return;

    await eliminarCliente(selectedCliente._id);

    setIsDeleteModalOpen(false);
    setSelectedCliente(null);

    obtenerClientes();
  };

  return (
    <div className="flex min-h-screen bg-[#f8fafc]">

      <Sidebar />

      <main className="flex-1 p-8">

        <div className="max-w-7xl mx-auto">

          {/* HEADER */}

          <div className="flex justify-between items-center mb-8">

            <div>

              <h1 className="text-2xl font-bold">
                Clientes
              </h1>

              <p className="text-sm text-slate-500">
                Gestión de clientes registrados
              </p>

            </div>

            <div className="mb-6 flex justify-between items-center">

            <input
              type="text"
              placeholder="Buscar cliente por nombre o DNI..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border rounded-xl px-4 py-2 text-sm w-72 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

          </div>

            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-xl"
            >
              <Plus size={18} />
              Nuevo Cliente
            </button>

          </div>

          {/* TABLA */}

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

            {loading ? (

              <div className="flex justify-center p-16">
                <Loader2 className="animate-spin text-blue-600" />
              </div>

            ) : clientes.length === 0 ? (

              <div className="text-center p-16">

                <Users className="mx-auto mb-3 text-gray-300" size={40} />

                <p className="text-gray-500">
                  No hay clientes registrados
                </p>

              </div>

            ) : (

              <table className="w-full text-sm">

                <thead className="bg-slate-50">

                  <tr>

                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">
                      Código
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">
                      Cliente
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">
                      DNI
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">
                      Teléfono
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">
                      Universidad
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">
                      Estado
                    </th>

                    <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase">
                      Acciones
                    </th>

                  </tr>

                </thead>

                <tbody className="divide-y divide-slate-100">

                  {clientesPaginados.map((cliente: any) => (

                    <tr
                      key={cliente._id}
                      className="hover:bg-blue-50/40 transition-colors"
                    >

                      <td className="px-6 py-4 font-medium text-slate-700">
                        {cliente.codigo_universitario}
                      </td>

                      {/* Avatar del cliente */}
                      <td className="px-6 py-4">

                        <div className="flex items-center gap-3">

                          <AvatarCliente
                            nombre={cliente.nombres}
                            apellido={cliente.apellidos}
                          />

                          <div className="flex flex-col">
                            <span className="font-semibold text-slate-900">
                              {cliente.nombres} {cliente.apellidos}
                            </span>
                          </div>

                        </div>

                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {cliente.dni}
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {cliente.telefono}
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {cliente.universidad}
                      </td>

                      <td className="px-6 py-4">
                        <BadgeEstado estado={cliente.estado} />
                      </td>

                      <td className="px-6 py-4 flex justify-end gap-2">

                        <button
                          onClick={() => handleEdit(cliente)}
                          className="px-3 py-1.5 text-xs font-medium bg-amber-100 text-amber-700 rounded-lg hover:bg-amber-200"
                        >
                          Editar
                        </button>

                        <button
                          onClick={() => handleDeleteConfirm(cliente)}
                          className="px-3 py-1.5 text-xs font-medium bg-red-100 text-red-700 rounded-lg hover:bg-red-200"
                        >
                          Eliminar
                        </button>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            )}

          </div>
            {/* Paginación */}
          <div className="flex justify-center gap-2 p-4">

            {Array.from({ length: totalPages }).map((_, i) => (

              <button
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                className={`px-3 py-1 rounded-lg text-sm ${
                  currentPage === i + 1
                    ? "bg-gray-600 text-white"
                    : "bg-gray-100"
                }`}
              >
                {i + 1}
              </button>

            ))}

          </div>

        </div>

      </main>

      {/* MODAL CREAR */}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Registrar Cliente"
        description="Ingresa los datos del nuevo cliente"
      >
        <FormCliente onSuccess={handleSuccess} />
      </Modal>

      {/* MODAL EDITAR */}

      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Editar Cliente"
      >
        {selectedCliente && (
          <FormCliente
            cliente={selectedCliente}
            onSuccess={() => {
              setIsEditModalOpen(false);
              obtenerClientes();
            }}
          />
        )}
      </Modal>

      {/* MODAL ELIMINAR */}

      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Eliminar Cliente"
        description="¿Estás seguro de eliminar este cliente?"
      >
        <div className="flex justify-end gap-3 mt-6">

          <button
            onClick={() => setIsDeleteModalOpen(false)}
            className="px-4 py-2 rounded-lg border"
          >
            Cancelar
          </button>

          <button
            onClick={handleDelete}
            className="px-4 py-2 rounded-lg bg-red-600 text-white"
          >
            Eliminar
          </button>

        </div>
      </Modal>

    </div>
  );
}

function BadgeEstado({ estado }: { estado: string }) {

  const styles: Record<string, string> = {
    activo: "bg-green-100 text-green-700",
    inactivo: "bg-red-100 text-red-700",
  };

  const currentStyle =
    styles[(estado || "").toLowerCase()] ||
    "bg-gray-100 text-gray-600";

  return (
    <span className={`px-2.5 py-1 text-xs font-semibold rounded-lg ${currentStyle}`}>
      {estado}
    </span>
  );
}

// Avatar del cliente Funcion

function AvatarCliente({ nombre, apellido }: any) {

  const iniciales =
    `${nombre[0] || ""}${apellido[0] || ""}`.toUpperCase();

  return (
    <div className="w-9 h-9 flex items-center justify-center rounded-full bg-blue-100 text-blue-700 font-bold text-sm">
      {iniciales}
    </div>
  );
}
