"use client";

import { useState } from "react";
import { useClientes } from "@/lib/cliente-context";
import { useGarantias } from "@/lib/garantia-context";
import { usePrestamos } from "@/lib/prestamo-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/apiFetch";
import { toast } from "sonner";
import { CheckCircle, FileText, Mail } from "lucide-react";
import { ItemType } from "@/lib/types";

export default function FormPrestamoCompleto({ onSuccess, onClose }: any) {
  const { clientes, crearCliente } = useClientes();
  const { garantias, crearGarantia } = useGarantias();
  const { crearPrestamo, prestamos } = usePrestamos();

  const [loading, setLoading] = useState(false);
  const [pdfGenerado, setPdfGenerado] = useState<string | null>(null);
  const [contratoId, setContratoId] = useState<string | null>(null);
  const [enviandoEmail, setEnviandoEmail] = useState(false);

  // Filtros dinámicos basados en ocupación
  const clientesConActivo = new Set(
    (prestamos || [])
      .filter((p: any) => p.estado !== "pagado")
      .map((p: any) => String(p.cliente_id?._id || p.cliente_id?.id || p.cliente_id))
  );

  const clientesDisponibles = clientes.filter(
    (c: any) => !clientesConActivo.has(String(c._id || c.id))
  );

  // -- ESTADOS CLIENTE --
  const [tipoCliente, setTipoCliente] = useState<"existente" | "nuevo">("existente");
  const [clienteSeleccionado, setClienteSeleccionado] = useState("");
  const [clienteForm, setClienteForm] = useState({
    nombres: "", apellidos: "", dni: "", universidad: "", email: "", telefono: "", facultad: "", codigo_universitario: ""
  });

  // -- ESTADOS GARANTIA --
  const [tipoGarantia, setTipoGarantia] = useState<"existente" | "nueva">("nueva");
  const [garantiaSeleccionada, setGarantiaSeleccionada] = useState("");
  const [garantiaForm, setGarantiaForm] = useState({
    tipo: "Laptop", tipo_otro: "", marca: "", modelo: "", serie: "", accesorios: "", valor_estimado: "", estado_fisico: ""
  });

  // -- ESTADOS PRESTAMO --
  const [prestamoForm, setPrestamoForm] = useState({
    monto_prestado: "", interes_mensual: "5", numero_cuotas: "1", frecuencia_pago: "mensual"
  });

  const [imagen, setImagen] = useState<File | null>(null);

  const handleClienteChange = (e: any) => setClienteForm({ ...clienteForm, [e.target.name]: e.target.value });
  const handleGarantiaChange = (e: any) => setGarantiaForm({ ...garantiaForm, [e.target.name]: e.target.value });
  const handlePrestamoChange = (e: any) => setPrestamoForm({ ...prestamoForm, [e.target.name]: e.target.value });

  const garantiasFiltradas = garantias.filter((g: any) => 
    g.estado_inventario === "Disponible" &&
    (!g.cliente_id || String(g.cliente_id) === String(clienteSeleccionado))
  );

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1. Cliente
      let c_id = clienteSeleccionado;
      if (tipoCliente === "nuevo") {
        const nc = await crearCliente(clienteForm);
        c_id = nc.id || (nc as any)._id;
      } else if (!c_id) {
        throw new Error("Seleccione un cliente válido");
      }

      // 2. Garantía
      let g_id = garantiaSeleccionada;
      if (tipoGarantia === "nueva") {
        const tipoFinal = garantiaForm.tipo === "Otro" ? garantiaForm.tipo_otro : garantiaForm.tipo;
        const ng = await crearGarantia({
          ...garantiaForm,
          tipo: tipoFinal as ItemType,
          valor_estimado: Number(garantiaForm.valor_estimado),
          estado_fisico: garantiaForm.estado_fisico,
          accesorios: garantiaForm.accesorios.split(",").map((a) => a.trim()),
          estado_inventario: "Disponible"
        });
        g_id = ng.id || (ng as any)._id;
      } else if (!g_id) {
        throw new Error("Seleccione una garantía válida");
      }

      // 3. Préstamo
      const m = Number(prestamoForm.monto_prestado);
      const i = Number(prestamoForm.interes_mensual);
      const cuotas = Number(prestamoForm.numero_cuotas);
      
      let diasIncremento = 30;
      if (prestamoForm.frecuencia_pago === "diario") diasIncremento = 1;
      else if (prestamoForm.frecuencia_pago === "semanal") diasIncremento = 7;
      else if (prestamoForm.frecuencia_pago === "quincenal") diasIncremento = 15;

      const hoy = new Date();
      hoy.setDate(hoy.getDate() + (cuotas * diasIncremento));
      const fechaVenc = hoy.toISOString().split("T")[0];

      const payload = new FormData();
      payload.append("cliente_id", c_id.toString());
      payload.append("garantia_id", g_id.toString());
      payload.append("monto_prestado", m.toString());
      payload.append("interes_mensual", i.toString());
      payload.append("numero_cuotas", cuotas.toString());
      payload.append("frecuencia_pago", prestamoForm.frecuencia_pago);
      payload.append("fecha_vencimiento", fechaVenc);

      if (imagen) {
         payload.append("imagen_evidencia", imagen);
      }

      const nuevoPrestamo = await crearPrestamo(payload);

      const p_id = nuevoPrestamo.id || (nuevoPrestamo as any)._id;

      // 4. Contrato y PDF
      const numContrato = `CTR-${Date.now().toString().slice(-6)}`;
      const resContrato = await apiFetch<any>("/contrato", {
        method: "POST",
        body: JSON.stringify({
          prestamo_id: p_id,
          numero_contrato: numContrato,
          interes: `${i}% mensual`,
          penalidad_mora: "S/ 2 por día de atraso",
          dias_gracia: 0,
          clausula_garantia: "El prestatario acepta que, en caso de impago tras la fecha de vencimiento, la garantía entregada pasará a ser propiedad del prestamista sin reclamo alguno."
        })
      });

      toast.success("¡Registro Exitoso y Contrato Generado!");
      setPdfGenerado(resContrato.pdfUrl || resContrato.contrato?.archivo_pdf);
      setContratoId(resContrato.contrato?._id || resContrato.contrato?.id);
      
      if (onSuccess) {
         await onSuccess(); // Update hooks
      }

    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Fallo en el proceso de creación.");
    } finally {
      setLoading(false);
    }
  };

  const handleEnviarEmail = async () => {
    if (!contratoId) return;
    setEnviandoEmail(true);
    try {
      await apiFetch(`/contrato/${contratoId}/enviar-email`, {
        method: "POST"
      });
      toast.success("¡Email enviado con éxito!");
    } catch (error: any) {
      toast.error(error.message || "Error al enviar el email.");
    } finally {
      setEnviandoEmail(false);
    }
  };

  if (pdfGenerado) {
    return (
      <div className="flex flex-col items-center justify-center p-8 space-y-6 text-center">
        <CheckCircle className="w-16 h-16 text-green-500" />
        <h2 className="text-2xl font-bold text-slate-800">¡Préstamo Registrado!</h2>
        <p className="text-slate-600 mb-4">El proceso se completó y se ha generado el contrato en formato PDF.</p>
        
        <div className="flex flex-wrap items-center justify-center gap-4">
          <a
            href={pdfGenerado}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-lg shadow-sm font-medium transition-colors"
          >
            <FileText className="w-5 h-5" />
            Descargar/Ver PDF
          </a>

          <Button 
            onClick={handleEnviarEmail}
            disabled={enviandoEmail}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg shadow-sm font-medium"
          >
            <Mail className="w-5 h-5" />
            {enviandoEmail ? "Enviando..." : "Enviar por Correo"}
          </Button>

          <Button type="button" variant="outline" onClick={onClose} className="px-5 py-2.5">
            Cerrar Ventana
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto">

         
      {/* 1. SECCION CLIENTE */}
      <div className="p-4 border rounded-xl bg-slate-50 border-slate-200">
        <h3 className="font-semibold text-slate-800 mb-3 flex items-center justify-between">
          1. Datos del Cliente
          <div className="flex gap-2 text-sm font-normal">
            <button type="button" onClick={() => setTipoCliente("existente")} className={`px-3 py-1 rounded-md ${tipoCliente==="existente"?"bg-blue-600 text-white":"bg-slate-200 text-slate-700"}`}>Existente</button>
            <button type="button" onClick={() => setTipoCliente("nuevo")} className={`px-3 py-1 rounded-md ${tipoCliente==="nuevo"?"bg-blue-600 text-white":"bg-slate-200 text-slate-700"}`}>Nuevo</button>
          </div>
        </h3>

        {tipoCliente === "existente" ? (
            <select
                value={clienteSeleccionado}
                onChange={(e) => setClienteSeleccionado(e.target.value)}
                className="w-full border rounded-lg p-2 bg-white"
                required={tipoCliente === "existente"}
            >
                <option value="">-- Seleccionar cliente válido --</option>
                {clientesDisponibles.map((c: any, index: number) => (
                <option key={c._id || c.id || index} value={c._id || c.id}>
                    {c.nombres} {c.apellidos} - {c.dni}
                </option>
                ))}
            </select>
        ) : (
            <div className="grid grid-cols-2 gap-3">
              <Input placeholder="Nombres" name="nombres" value={clienteForm.nombres} onChange={handleClienteChange} required />
              <Input placeholder="Apellidos" name="apellidos" value={clienteForm.apellidos} onChange={handleClienteChange} required />
              <Input placeholder="DNI" name="dni" value={clienteForm.dni} onChange={handleClienteChange} required />
              <Input placeholder="Correo Electrónico" name="email" type="email" value={clienteForm.email} onChange={handleClienteChange} required />
              <Input placeholder="Teléfono" name="telefono" value={clienteForm.telefono} onChange={handleClienteChange} />
              <Input placeholder="Universidad" name="universidad" value={clienteForm.universidad} onChange={handleClienteChange} />
              <Input placeholder="Facultad" name="facultad" value={clienteForm.facultad} onChange={handleClienteChange} />
              <Input placeholder="Cód. Universitario" name="codigo_universitario" value={clienteForm.codigo_universitario} onChange={handleClienteChange} required />
            </div>
        )}
      </div>

      {/* 2. SECCION GARANTIA */}
      <div className="p-4 border rounded-xl bg-slate-50 border-slate-200">
        <h3 className="font-semibold text-slate-800 mb-3 flex items-center justify-between">
          2. Elegir Garantía (Prenda)
          <div className="flex gap-2 text-sm font-normal">
            <button type="button" onClick={() => setTipoGarantia("existente")} className={`px-3 py-1 rounded-md ${tipoGarantia==="existente"?"bg-blue-600 text-white":"bg-slate-200 text-slate-700"}`}>Existente</button>
            <button type="button" onClick={() => setTipoGarantia("nueva")} className={`px-3 py-1 rounded-md ${tipoGarantia==="nueva"?"bg-blue-600 text-white":"bg-slate-200 text-slate-700"}`}>Nueva</button>
          </div>
        </h3>

        {tipoGarantia === "existente" ? (
            <select
                value={garantiaSeleccionada}
                onChange={(e) => setGarantiaSeleccionada(e.target.value)}
                className="w-full border rounded-lg p-2 bg-white"
                required={tipoGarantia === "existente"}
            >
                <option value="">-- Seleccionar garantía disponible --</option>
                {garantiasFiltradas.map((g: any, index: number) => (
                <option key={g._id || g.id || index} value={g._id || g.id}>
                    {g.tipo} - {g.marca} {g.modelo} (Serie: {g.serie})
                </option>
                ))}
            </select>
        ) : (
            <div className="grid grid-cols-2 gap-3">
              <select name="tipo" value={garantiaForm.tipo} onChange={handleGarantiaChange} className="border rounded-lg p-2 bg-white w-full" required>
                <option value="Laptop">Laptop</option>
                <option value="Celular">Celular</option>
                <option value="Tablet">Tablet</option>
                <option value="Monitor">Monitor</option>
                <option value="Otro">Otro</option>
              </select>
              
              {garantiaForm.tipo === "Otro" && (
                <Input placeholder="Especifique el tipo..." name="tipo_otro" value={garantiaForm.tipo_otro} onChange={handleGarantiaChange} required />
              )}
              <Input type="file" accept="image/*" onChange={(e) => setImagen(e.target.files?.[0] || null)} className="text-sm" />
              <Input placeholder="Marca" name="marca" value={garantiaForm.marca} onChange={handleGarantiaChange} required />
              <Input placeholder="Modelo" name="modelo" value={garantiaForm.modelo} onChange={handleGarantiaChange} required />
              <Input placeholder="N° de Serie" name="serie" value={garantiaForm.serie} onChange={handleGarantiaChange} required />
              <Input placeholder="Accesorios" name="accesorios" value={garantiaForm.accesorios} onChange={handleGarantiaChange} required />
              <Input placeholder="Estado Físico" name="estado_fisico" value={garantiaForm.estado_fisico} onChange={handleGarantiaChange} required />
              <Input placeholder="Valor Estimado (S/)" type="number" name="valor_estimado" value={garantiaForm.valor_estimado} onChange={handleGarantiaChange} required />
            </div>
        )}
      </div>

      {/* 3. SECCION PRESTAMO */}
      <div className="grid grid-cols-5 gap-4 border-t pt-4">
        <div>
           <label className="text-xs font-bold text-slate-600 mb-1 block">Monto a Prestar (S/)</label>
           <Input type="number" name="monto_prestado" value={prestamoForm.monto_prestado} onChange={handlePrestamoChange} required min="1" />
        </div>
        <div>
           <label className="text-xs font-bold text-slate-600 mb-1 block">Interés Mensual (%)</label>
           <Input type="number" name="interes_mensual" value={prestamoForm.interes_mensual} onChange={handlePrestamoChange} required min="0" />
        </div>
        <div>
           <label className="text-xs font-bold text-slate-600 mb-1 block">Cuotas</label>
           <Input type="number" name="numero_cuotas" value={prestamoForm.numero_cuotas} onChange={handlePrestamoChange} required min="1" max="12" />
        </div>
        <div>
           <label className="text-xs font-bold text-slate-600 mb-1 block ">Frecuencia</label>
           <select name="frecuencia_pago" value={prestamoForm.frecuencia_pago} onChange={handlePrestamoChange} className="w-full border rounded-lg p-2 bg-white text-sm" required>
             <option value="diario">Diario</option>
             <option value="semanal">Semanal</option>
             <option value="quincenal">Quincenal</option>
             <option value="mensual">Mensual</option>
           </select>
        </div>
      </div>

      {/* SUBMIT */}
      <Button
        type="submit"
        disabled={loading}
        className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-6 text-lg rounded-xl shadow-lg mt-4"
      >
        {loading ? "Procesando Registros y PDF..." : "Registrar Préstamo y Generar PDF"}
      </Button>
      
    </form>
  );
}
