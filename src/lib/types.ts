// ===============================
// ESTADOS GENERALES
// ===============================

export type ItemEstado = 'activo' | 'inactivo' | 'moroso';

export type EstadoPrestamo =
  | "activo"
  | "pagado"
  | "vencido"
  | "en_mora"
  | "ejecutado";

// ===============================
// CLIENTE
// ===============================

export interface Cliente {
  id: string;
  codigo_universitario: string;
  nombres: string;
  apellidos: string;
  dni: string;
  email: string;
  telefono: string;
  universidad: string;
  facultad: string;
  estado: ItemEstado;

  // ⚠️ Desde backend siempre llega como string ISO
  createdAt: string;
  updatedAt: string;
}

// ===============================
// GARANTÍA
// ===============================

export type ItemType = 'Laptop' | 'Celular' | 'Tablet' | 'Monitor' | 'Otro';
export type ItemStatus = 'Excelente' | 'Bueno' | 'Regular' | 'Malo';

export type EstadoInventario = 'Disponible' | 'Prestado' | 'Retenido';

export interface Garantia {
  id: string;
  tipo: ItemType;
  marca: string;
  modelo: string;
  serie: string;
  estado_fisico: ItemStatus;
  valor_estimado: number;
  accesorios: string[];
  observaciones: string;
  estado_inventario: EstadoInventario;
  imagen_evidencia?: string;

  createdAt: string;
  updatedAt: string;
}

// ===============================
// PAGOS
// ===============================

export interface Pago {
  id: string;
  prestamo_id: string;
  monto_pagado: number;
  tipo: string;        // abono | cancelacion | mora
  medio_pago: string;  // efectivo | yape | plin | transferencia
  fecha_pago: string;
  observaciones: string;
  numero_comprobante: string;
  comprobante_pdf: string;

  createdAt: string;
  updatedAt: string;  
}

// ===============================
// PRÉSTAMOS
// ===============================

export interface Prestamo {
  id: string;
  _id?: string;
  cliente_id: any;
  garantia_id: any;

  monto_prestado: number;
  interes_mensual: number;
  numero_cuotas: number;
  frecuencia_pago?: string;
  

  cuotas?: {
    numero: number;
    monto_cuota: number;
    fecha_vencimiento: string;
    estado: string;
    monto_pagado: number;
    mora_generada: number;
  }[];

  monto_total: number;

  interes_generado: number;
  monto_mora: number;
  dias_atraso: number;

  fecha_inicio: string;
  fecha_vencimiento: string;

  // Puede no venir desde backend (se calcula)
  saldo_pendiente?: number;

  estado: EstadoPrestamo;

  createdAt: string;
  updatedAt: string;
}

// 🔥 MUY IMPORTANTE PARA EL DASHBOARD
// préstamo con relaciones incluidas
export interface PrestamoConRelaciones extends Prestamo {
  cliente: Cliente;
  garantia: Garantia;
  pagos: Pago[];
}

// ===============================
// CONTRATOS
// ===============================

export interface Contrato {
  id: string;
  prestamo_id: string;
  numero_contrato: string;
  fecha_firma: string;
  interes: string;
  penalidad_mora: string;
  dias_gracia: number;
  clausula_garantia: string;
  archivo_pdf: string;
  firmado_usuario: boolean;

  createdAt: string;
  updatedAt: string;
}

// ===============================
// USUARIOS / AUTH
// ===============================

export type RolUsuario = 'admin' | 'operador';

export interface Usuario {
  id: string;
  username: string;
  email: string;
  rol: RolUsuario;

  // Laravel/MySQL puede enviar 0/1
  estado: boolean | number;

  createdAt: string;
  updatedAt: string;
}

// respuesta del login
export interface AuthResponse {
  user: Usuario;
  token: string;
}

// ===============================
// DASHBOARD
// ===============================

export interface DashboardEstadisticas {
  totalPrestamos: number;
  prestamosActivos: number;
  prestamosVencidos: number;
  montoTotal: number;
  saldoPendiente: number;
}

// alertas de vencidos
export interface AlertaVencido {
  prestamo_id: string;
  cliente: string;
  telefono: string;
  fecha_vencimiento: string;
  dias_atraso: number;
  monto_pendiente: number;
}

// ===============================
// MÉTRICAS PARA GRÁFICOS
// ===============================

export interface PrestamosPorMes {
  mes: string; // "Enero", "Febrero", etc
  cantidad: number;
  monto: number;
}
