const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {

  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("token")
      : null;

  const headers: HeadersInit = {
    ...(!(options.body instanceof FormData) && { "Content-Type": "application/json" }),
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const url = `${API_URL}${endpoint}`;

  console.log("API REQUEST:", {
    url,
    method: options.method || "GET",
    body: options.body,
  });

  const response = await fetch(url, {
    ...options,
    headers,
  });

  // ==============================
  // Manejo de sesión expirada
  // ==============================

  if (response.status === 401) {
    console.warn("Token expirado o no autorizado");

    if (typeof window !== "undefined") {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }

    throw new Error("No autorizado");
  }

  // ==============================
  // Manejo de errores API
  // ==============================

  if (!response.ok) {

    let errorData: any = null;

    try {
      errorData = await response.json();
    } catch {
      try {
        errorData = await response.text();
      } catch {
        errorData = "Error desconocido";
      }
    }

    console.error("API ERROR:", {
      url,
      status: response.status,
      error: errorData,
    });

    throw new Error(
      errorData?.error ||
      errorData?.message ||
      errorData ||
      "Error en la petición"
    );
  }

  // ==============================
  // No Content
  // ==============================

  if (response.status === 204) {
    return null as T;
  }

  // ==============================
  // Respuesta normal
  // ==============================

  const data = await response.json();

  console.log("API RESPONSE:", data);

  return data;
}