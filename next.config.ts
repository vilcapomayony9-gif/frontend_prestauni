/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Si usas Server Actions, esto evita errores de "Invalid Origin"
    serverActions: {
      allowedOrigins: ['[IP_ADDRESS]', 'localhost:3000'],
    },
  },
  // Opcional: Desactivar linting durante builds si te da problemas en local
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
