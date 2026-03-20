"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useGarantias } from "@/lib/garantia-context";
import { ItemType, ItemStatus } from "@/lib/types";

const itemTypes: ItemType[] = ["Laptop", "Celular", "Tablet", "Monitor"];

export default function FormArticulo({ onSuccess }: { onSuccess?: () => void }) {
  const { crearGarantia } = useGarantias();

  const initialFormState = {
    tipo: "Laptop" as ItemType,
    marca: "",
    modelo: "",
    serie: "",
    estado_fisico: "Bueno" as ItemStatus,
    valor_estimado: "",
    accesorios: "",
    observaciones: "",
  };

  const [formData, setFormData] = useState(initialFormState);
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.marca || !formData.modelo || !formData.serie) {
      alert("Completa los campos obligatorios");
      return;
    }

    try {
      setLoading(true);

      await crearGarantia({
        tipo: formData.tipo,
        marca: formData.marca,
        modelo: formData.modelo,
        serie: formData.serie,
        estado_fisico: formData.estado_fisico,
        valor_estimado: Number(formData.valor_estimado) || 0,
        accesorios: formData.accesorios.split(","),
        observaciones: formData.observaciones,
        estado_inventario: "Disponible",
      });

      setFormData(initialFormState);
      onSuccess?.();
    } catch (error) {
      console.error(error);
      alert("Error al registrar el artículo");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Registrar Artículo</CardTitle>
        <CardDescription>Llena los campos para registrar un nuevo artículo</CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label className="block text-sm font-medium mb-1">
              Tipo de Artículo *
            </label>

            <Select
              value={formData.tipo}
              onValueChange={(val) => handleSelectChange("tipo", val)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecciona un tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Laptop">Laptop</SelectItem>
                <SelectItem value="Celular">Celular</SelectItem>
                <SelectItem value="Tablet">Tablet</SelectItem>
                <SelectItem value="Monitor">Monitor</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <Input name="marca" value={formData.marca} onChange={handleChange} placeholder="Marca" required />
            <Input name="modelo" value={formData.modelo} onChange={handleChange} placeholder="Modelo" required />
            <Input name="serie" value={formData.serie} onChange={handleChange} placeholder="Serie" required />

            <Select
              value={formData.estado_fisico}
              onValueChange={(val) => handleSelectChange("estado_fisico", val)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Estado físico" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Excelente">Excelente</SelectItem>
                <SelectItem value="Bueno">Bueno</SelectItem>
                <SelectItem value="Regular">Regular</SelectItem>
                <SelectItem value="Malo">Malo</SelectItem>
              </SelectContent>
            </Select>

            <Input
              name="valor_estimado"
              value={formData.valor_estimado}
              onChange={handleChange}
              placeholder="Valor estimado"
              type="number"
              required
            />

            <Input name="accesorios" value={formData.accesorios} onChange={handleChange} placeholder="Accesorios" required />

            <div className="md:col-span-2">
              <Input name="observaciones" value={formData.observaciones} onChange={handleChange} placeholder="Observaciones" required />
            </div>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700"
          >
            {loading ? "Guardando..." : "Registrar Artículo"}
          </Button>

        </form>
      </CardContent>
    </Card>
  );
}
