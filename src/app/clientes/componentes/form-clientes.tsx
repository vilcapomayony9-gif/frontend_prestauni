"use client";

import { useState } from "react";
import { useClientes } from "@/lib/cliente-context";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function FormCliente({ onSuccess }: { onSuccess?: () => void }) {

  const { crearCliente } = useClientes();

  const initialState = {
    codigo_universitario: "",
    nombres: "",
    apellidos: "",
    dni: "",
    email: "",
    telefono: "",
    universidad: "",
    facultad: "",
    estado: "activo",
  };

  const [formData, setFormData] = useState(initialState);
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {

    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSelectChange = (value: string) => {

    setFormData((prev) => ({
      ...prev,
      estado: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {

    e.preventDefault();

    try {

      setLoading(true);

      await crearCliente({
        codigo_universitario: formData.codigo_universitario,
        nombres: formData.nombres,
        apellidos: formData.apellidos,
        dni: formData.dni,
        email: formData.email,
        telefono: formData.telefono,
        universidad: formData.universidad,
        facultad: formData.facultad,
        estado: formData.estado,
      });

      setFormData(initialState);

      onSuccess?.();

    } catch (error) {

      console.error(error);
      alert("Error al registrar cliente");

    } finally {

      setLoading(false);

    }
  };

  return (
    <Card>

      <CardHeader>
        <CardTitle>Registrar Cliente</CardTitle>
        <CardDescription>
          Ingresa la información del cliente universitario
        </CardDescription>
      </CardHeader>

      <CardContent>

        <form onSubmit={handleSubmit} className="space-y-4">

          <Input
            name="codigo_universitario"
            value={formData.codigo_universitario}
            onChange={handleChange}
            placeholder="Código universitario"
            required
          />

          <div className="grid grid-cols-2 gap-4">

            <Input
              name="nombres"
              value={formData.nombres}
              onChange={handleChange}
              placeholder="Nombres"
              required
            />

            <Input
              name="apellidos"
              value={formData.apellidos}
              onChange={handleChange}
              placeholder="Apellidos"
              required
            />

          </div>

          <div className="grid grid-cols-2 gap-4">

            <Input
              name="dni"
              value={formData.dni}
              onChange={handleChange}
              placeholder="DNI"
              required
            />

            <Input
              name="telefono"
              value={formData.telefono}
              onChange={handleChange}
              placeholder="Teléfono"
              required
            />

          </div>

          <Input
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Correo electrónico"
            type="email"
          />

          <div className="grid grid-cols-2 gap-4">

            <Input
              name="universidad"
              value={formData.universidad}
              onChange={handleChange}
              placeholder="Universidad"
            />

            <Input
              name="facultad"
              value={formData.facultad}
              onChange={handleChange}
              placeholder="Facultad"
            />

          </div>

          <div>

            <label className="text-sm font-medium">
              Estado
            </label>

            <Select
              value={formData.estado}
              onValueChange={handleSelectChange}
            >
              <SelectTrigger>
                <SelectValue placeholder="Estado" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="activo">Activo</SelectItem>
                <SelectItem value="inactivo">Inactivo</SelectItem>
              </SelectContent>

            </Select>

          </div>

          <Button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700"
            disabled={loading}
          >
            {loading ? "Guardando..." : "Registrar Cliente"}
          </Button>

        </form>

      </CardContent>

    </Card>
  );
}