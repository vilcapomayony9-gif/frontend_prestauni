"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-6 selection:bg-emerald-100">
      <div className="relative w-full max-w-lg text-center">
        
        {/* ELEMENTO DECORATIVO DE FONDO (Sutil) */}
        <div className="absolute inset-0 -z-10 flex items-center justify-center blur-3xl opacity-20">
          <div className="w-72 h-72 bg-emerald-400 rounded-full" />
        </div>

        {/* CONTENIDO PRINCIPAL */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          {/* ICONO CON CÍRCULO */}
          <div className="flex justify-center mb-8">
            <div className="relative flex items-center justify-center w-20 h-20 bg-slate-50 rounded-2xl border border-slate-100">
              <Search className="w-8 h-8 text-emerald-600" strokeWidth={1.5} />
              <motion.div 
                className="absolute inset-0 border-2 border-emerald-500 rounded-2xl"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: [0, 1, 0], scale: [1, 1.2, 1.3] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </div>
          </div>

          <h1 className="text-[150px] font-light leading-none tracking-tighter text-slate-900">
            404
          </h1>

          <h2 className="mt-4 text-xl font-medium text-slate-800 tracking-tight">
            Página no encontrada
          </h2>

          <p className="mt-3 text-slate-500 text-sm max-w-[280px] mx-auto leading-relaxed">
            El recurso que buscas no está disponible. Verifica la URL o regresa al inicio.
          </p>

          <div className="mt-10">
            <Link href="/dashboard" className="group inline-flex items-center gap-2 text-sm font-medium text-slate-900 transition-all">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 group-hover:bg-emerald-600 group-hover:text-white transition-all">
                <ArrowLeft size={16} />
              </div>
              <span className="group-hover:translate-x-1 transition-transform">
                Volver al Panel Principal
              </span>
            </Link>
          </div>
        </motion.div>

        {/* FOOTER MÍNIMO */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="absolute bottom-[-100px] left-0 right-0 text-[10px] uppercase tracking-[0.2em] text-slate-300"
        >
          Sistema de Gestión de Préstamos v2.0
        </motion.div>
      </div>
    </div>
  );
}