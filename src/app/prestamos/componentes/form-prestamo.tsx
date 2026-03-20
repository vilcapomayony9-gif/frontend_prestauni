"use client";

import { useState } from "react";
import { useClientes } from "@/lib/cliente-context";
import { useGarantias } from "@/lib/garantia-context";
import { usePrestamos } from "@/lib/prestamo-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function FormPrestamo({ onSuccess }: any) {

  const { clientes } = useClientes();
  const { garantias } = useGarantias();
  const { crearPrestamo, prestamos } = usePrestamos();

  const clientesConActivo = new Set(
    (prestamos || [])
      .filter((p: any) => p.estado !== "pagado")
      .map((p: any) => String(p.cliente_id?._id || p.cliente_id?.id || p.cliente_id))
  );

  const clientesDisponibles = clientes.filter(
    (c: any) => !clientesConActivo.has(String(c._id || c.id))
  );

  const [formData, setFormData] = useState({
    cliente_id: "",
    garantia_id: "",
    monto_prestado: "",
    interes_mensual: "",
    plazo_dias: "",
  });

  const handleChange = (e: any) => {

    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value
    });
  };

  const monto = Number(formData.monto_prestado || 0);
  const interes = Number(formData.interes_mensual || 0);

  const montoTotal = monto + (monto * interes) / 100;

  const fechaVencimiento = () => {

    if (!formData.plazo_dias) return "";

    const hoy = new Date();

    hoy.setDate(hoy.getDate() + Number(formData.plazo_dias));

    return hoy.toISOString().split("T")[0];
  };

  const handleSubmit = async (e: any) => {

    e.preventDefault();

    try {

      await crearPrestamo({
        cliente_id: formData.cliente_id,
        garantia_id: formData.garantia_id,
        monto_prestado: Number(formData.monto_prestado),
        interes_mensual: Number(formData.interes_mensual),
        plazo_dias: Number(formData.plazo_dias),
        fecha_vencimiento: fechaVencimiento()
      });

      onSuccess();

    } catch (error) {

      console.error(error);
      alert("Error al registrar préstamo");

    }
  };

  return (

    <form onSubmit={handleSubmit} className="space-y-4">

      {/* CLIENTE */}

      <div>

        <label className="text-sm font-medium">Cliente</label>

        <select
          name="cliente_id"
          value={formData.cliente_id}
          onChange={handleChange}
          className="w-full border rounded-lg p-2"
          required
        >

          <option value="">Seleccionar cliente</option>

          {clientesDisponibles.map((cliente: any, index: number) => (

            <option key={cliente._id || cliente.id || index} value={cliente._id || cliente.id}>
              {cliente.nombres} {cliente.apellidos} - {cliente.dni}
            </option>

          ))}

        </select>

      </div>

      {/* GARANTIA */}

      <div>

        <label className="text-sm font-medium">Garantía</label>

        <select
          name="garantia_id"
          value={formData.garantia_id}
          onChange={handleChange}
          className="w-full border rounded-lg p-2"
          required
        >

          <option value="">Seleccionar garantía</option>

          {garantias
            .filter(
              (garantia: any) =>
                garantia.estado_inventario === "Disponible" &&
                (!garantia.cliente_id ||
                  String(garantia.cliente_id) === String(formData.cliente_id))
            )
            .map((garantia: any, index: number) => (
              <option key={garantia._id || garantia.id || index} value={garantia._id || garantia.id}>
                {garantia.tipo} - {garantia.marca} {garantia.modelo}
              </option>
            ))}

        </select>

      </div>

      {/* MONTO */}

      <Input
        type="number"
        name="monto_prestado"
        placeholder="Monto prestado"
        value={formData.monto_prestado}
        onChange={handleChange}
        required
      />

      {/* INTERES */}

      <Input
        type="number"
        name="interes_mensual"
        placeholder="Interés mensual (%)"
        value={formData.interes_mensual}
        onChange={handleChange}
        required
      />

      {/* PLAZO */}

      <Input
        type="number"
        name="plazo_dias"
        placeholder="Plazo en días"
        value={formData.plazo_dias}
        onChange={handleChange}
        required
      />

      {/* RESUMEN */}

      <div className="bg-slate-50 p-3 rounded-lg text-sm">

        <p>
          <strong>Monto Total:</strong> S/ {montoTotal.toFixed(2)}
        </p>

        <p>
          <strong>Fecha de Vencimiento:</strong> {fechaVencimiento()}
        </p>

      </div>

      <Button
        type="submit"
        className="w-full bg-blue-600 hover:bg-blue-700"
      >
        Registrar Préstamo
      </Button>

    </form>

  );
}