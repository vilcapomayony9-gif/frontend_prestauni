"use client";

import { useState, useEffect } from "react";
import { Bell, Search, LogOut, X, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Topbar() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
  const storedUser = localStorage.getItem("user");
  if (storedUser) {
    setUser(JSON.parse(storedUser));
  }
  }, []);

  const handleLogout = () => {
    // 1. Limpiar datos de sesión
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    
    // 2. Cerrar modal y redirigir
    setIsModalOpen(false);
    router.push("/login");
  };

  return (
    <>
      <header className="h-16 bg-white border-b border-gray-200 px-6 flex items-center justify-between sticky top-0 z-40">
        {/* Título */}
        <div>
          <h2 className="text-lg font-bold text-slate-800 leading-tight">
            Panel de Control
          </h2>
          <p className="text-[11px] text-slate-500 font-medium uppercase tracking-wider">
            Gestión general del sistema
          </p>
        </div>

        {/* Acciones Derecha */}
        <div className="flex items-center gap-4">
          {/* Buscador - Se oculta en móviles pequeños */}
          <div className="relative hidden lg:block">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              placeholder="Buscar préstamo o cliente..."
              className="w-72 pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all bg-slate-50"
            />
          </div>

          {/* Notificaciones */}
          <button className="relative p-2 rounded-xl hover:bg-slate-100 transition-colors group">
            <Bell className="h-5 w-5 text-slate-600 group-hover:text-emerald-600" />
            <span className="absolute top-1.5 right-1.5 bg-rose-500 text-white text-[10px] font-bold h-4 w-4 flex items-center justify-center rounded-full border-2 border-white">
              0
            </span>
          </button>

          {/* Perfil y Logout */}
          <div className="flex items-center gap-3 pl-4 border-l border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-bold shadow-sm shadow-emerald-200">
                {/* Automaticamente poner el Inicial del Usuario */}
                {user?.username?.charAt(0).toUpperCase()}
              </div>
              <div className="hidden md:block">
                <p className="text-sm font-bold text-slate-800 leading-none">{user?.username || "Usuario"}</p>
                <p className="text-[11px] text-slate-400 mt-1 font-medium">{user?.rol || "Administrador"}</p>
              </div>
            </div>

            {/* Botón para abrir el Modal de Logout */}
            <button 
              onClick={() => setIsModalOpen(true)}
              className="ml-2 p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* MODAL DE LOGOUT */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Overlay oscuro */}
          <div 
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300"
            onClick={() => setIsModalOpen(false)} 
          />
          
          {/* Contenido del Modal */}
          <div className="relative bg-white w-full max-w-sm rounded-3xl shadow-2xl p-8 animate-in zoom-in-95 duration-200">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="text-center">
              <div className="mx-auto w-16 h-16 bg-rose-50 rounded-2xl flex items-center justify-center mb-4">
                <AlertCircle className="h-8 w-8 text-rose-600" />
              </div>
              
              <h3 className="text-xl font-bold text-slate-900">¿Cerrar sesión?</h3>
              <p className="text-slate-500 text-sm mt-2 leading-relaxed">
                Estás a punto de salir del sistema. Tendrás que ingresar tus credenciales nuevamente para acceder.
              </p>

              <div className="mt-8 flex flex-col gap-3">
                <button
                  onClick={handleLogout}
                  className="w-full py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-rose-200 active:scale-[0.98]"
                >
                  Sí, cerrar sesión
                </button>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="w-full py-3 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-xl font-bold transition-all"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}