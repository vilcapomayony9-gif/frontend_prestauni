"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ItemType, ItemStatus } from "@/lib/types";


export default function Formulario() {
    const [formData, setFormData] = useState({
          codigo_universitario: "",
          nombres: "",
          apellidos: "",
          dni: "",
          email: "",
          telefono: "",
          universidad: "",
          facultad: "",
          estado: "",
    });
    const [loading, setLoading] = useState(false);
    const router = useRouter();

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
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/cliente`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.message || "Error al registrar la garantia");
            }
            router.push("/dashboard");
        } catch (err) {
            console.error(err instanceof Error ? err.message : "Error desconocido"  );
        }
    };
    

    return (
        <div className="flex min-h-screen w-full bg-white md:bg-gray-50">
            <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-6 sm:p-12">
                <div className="w-full max-w-[400px] flex flex-col items-center">
                    <h1>Formulario de Garantias</h1>
                    <form onSubmit={handleSubmit} className="w-full space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input name="codigo_universitario" value={formData.codigo_universitario} onChange={handleChange} placeholder="Código Universitario" required />
                            <Input name="nombres" value={formData.nombres} onChange={handleChange} placeholder="Nombres" required />
                            <Input name="apellidos" value={formData.apellidos} onChange={handleChange} placeholder="Apellidos" required />
                            <Input name="dni" value={formData.dni} onChange={handleChange} placeholder="DNI" required />
                            <Input name="email" value={formData.email} onChange={handleChange} placeholder="Email" required />
                            <Input name="telefono" value={formData.telefono} onChange={handleChange} placeholder="Teléfono" required />
                            <Input name="universidad" value={formData.universidad} onChange={handleChange} placeholder="Universidad" required />
                            <Input name="facultad" value={formData.facultad} onChange={handleChange} placeholder="Facultad" required />
                            <Input name="estado" value={formData.estado} onChange={handleChange} placeholder="Estado" required />
                        </div>
                        <Button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700">
                            {loading ? "Guardando..." : "Registrar Cliente"}
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
}