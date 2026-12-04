import type { Cliente } from './cliente';

export type EstadoReservacion = 'pendiente' | 'confirmada' | 'cancelada' | 'finalizada';

export interface SalonDeReservacion {
  id: number;
  nombre_salon: string;
  capacidad: number;
  precio: string;
  cantidad_horas: number;
}

export interface Reservacion {
  id: number;
  cliente_id: number;
  cliente?: Cliente;
  fecha_reservacion: string;
  fecha_evento: string;
  hora_inicio: string;
  hora_fin: string;
  estado: EstadoReservacion;
  observaciones: string | null;
  salones?: SalonDeReservacion[];
  created_at: string;
  updated_at: string;
}

export interface ReservacionPayload {
  cliente_id: number;
  fecha_reservacion: string;
  fecha_evento: string;
  hora_inicio: string;
  hora_fin: string;
  estado: EstadoReservacion;
  observaciones?: string | null;
}
