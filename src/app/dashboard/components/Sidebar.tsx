"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";  

const menu = [
  { name: "Inicio", href: "/dashboard" },
  { name: "Préstamos", href: "/prestamos" },
  { name: "Préstamos Pagados", href: "/prestamos/pagados" },
  { name: "Contratos", href: "/contratos" },
  { name: "Garantías", href: "/garantias" },
  { name: "Clientes", href: "/clientes" },
  { name: "Reportes", href: "/reportes" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    router.push("/login");
  };

  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-screen flex flex-col">

      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-gray-200">
        <h1 className="text-xl font-semibold text-emerald-600 tracking-tight">
          PrestaUni
        </h1>
      </div>

      {/* Menu */}
      <nav className="flex-1 p-4 space-y-1">

        {menu.map((item) => {
          const active = pathname === item.href;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition
                ${
                  active
                    ? "bg-emerald-50 text-emerald-600 font-medium"
                    : "text-gray-600 hover:bg-emerald-50 hover:text-emerald-600"
                }
              `}
            >
              {/* Dot indicator */}
              <span
                className={`w-2 h-2 rounded-full ${
                  active ? "bg-emerald-500" : "bg-gray-300"
                }`}
              />

              {item.name}
            </Link>
          );
        })}

      </nav>

      {/* User */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-semibold">
            {user?.username?.charAt(0).toUpperCase()}
          </div>

          <div>
            <p className="text-sm font-medium text-gray-800">
              {user?.username || "Usuario"}
            </p>
            <p className="text-xs text-gray-500">
              {user?.rol || "Administrador"}
            </p>
          </div>
        </div>
      </div>

    </aside>
  );
}
