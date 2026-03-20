"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); // Importante: evitar recarga de página
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Credenciales incorrectas");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al iniciar sesión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-white md:bg-gray-50">
      {/* SECCIÓN IZQUIERDA: Imagen (Solo visible en tablets grandes y desktop) */}
      <div className="hidden lg:block lg:w-1/2 relative">
        <img
          className="absolute inset-0 w-full h-full object-cover"
          src="https://raw.githubusercontent.com/prebuiltui/prebuiltui/main/assets/login/leftSideImage.png"
          alt="Login background"
        />
        <div className="absolute inset-0 bg-indigo-600/10 backdrop-blur-[2px]"></div>
      </div>

      {/* SECCIÓN DERECHA: Formulario */}
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-[400px] flex flex-col items-center">
          {/* Header */}
          <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl text-gray-900 font-bold tracking-tight">
              Iniciar sesión
            </h2>
            <p className="text-sm text-gray-500 mt-3">
              ¡Bienvenido de nuevo! Por favor ingresa tus datos.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="w-full space-y-5">
            {/* Botón Google */}
            <button
              type="button"
              className="w-full flex items-center justify-center gap-3 h-12 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 transition-all font-medium text-gray-700 shadow-sm"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                x="0px"
                y="0px"
                width="24"
                height="24"
                viewBox="0 0 48 48"
              >
                <path
                  fill="#FFC107"
                  d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"
                ></path>
                <path
                  fill="#FF3D00"
                  d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"
                ></path>
                <path
                  fill="#4CAF50"
                  d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"
                ></path>
                <path
                  fill="#1976D2"
                  d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"
                ></path>
              </svg>
              <a href="/www.google.com">Continuar con Google</a>
              
            </button>

            {/* Divisor */}
            <div className="flex items-center gap-4 py-2">
              <div className="flex-1 h-px bg-gray-200"></div>
              <p className="text-[12px] uppercase tracking-wider text-gray-400 font-semibold">
                o usa tu email
              </p>
              <div className="flex-1 h-px bg-gray-200"></div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-lg w-full text-center animate-pulse">
                {error}
              </div>
            )}

            {/* Email Input */}
            <div className="relative flex items-center group">
              <div className="absolute left-4 text-gray-400 group-focus-within:text-indigo-500 transition-colors">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
              </div>
              <input
                type="email"
                placeholder="Correo electrónico"
                className="w-full h-12 pl-12 pr-4 bg-gray-50 md:bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm text-gray-800"
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {/* Password Input */}
            <div className="relative flex items-center group">
              <div className="absolute left-4 text-gray-400 group-focus-within:text-indigo-500 transition-colors">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </div>
              <input
                type="password"
                placeholder="Contraseña"
                className="w-full h-12 pl-12 pr-4 bg-gray-50 md:bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm text-gray-800"
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {/* Options */}
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer text-gray-600 hover:text-indigo-600 transition-colors">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span>Recuérdame</span>
              </label>
              <a
                href="#"
                className="font-semibold text-indigo-600 hover:text-indigo-500"
              >
                ¿Olvidaste tu contraseña?
              </a>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] transition-all font-semibold shadow-lg shadow-indigo-200 flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {loading ? "Iniciando..." : "Iniciar Sesión"}
            </button>

            {/* Footer links */}
            <div className="text-center pt-4 space-y-2">
              <p className="text-sm text-gray-500">
                ¿No tienes cuenta?{" "}
                <a
                  className="text-indigo-600 font-bold hover:underline"
                  href="/register"
                >
                  Regístrate
                </a>
              </p>
              <p className="text-xs text-gray-400 uppercase tracking-widest pt-4">
                <a
                  className="hover:text-indigo-500 transition-colors"
                  href="/dashboard"
                >
                  Ver Dashboard Demo
                </a>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
