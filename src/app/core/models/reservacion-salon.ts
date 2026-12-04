import type { Salon } from './salon';

export interface ReservacionSalon {
  id: number;
  reservacion_id: number;
  salon_id: number;
  precio: string;
  cantidad_horas: number;
  salon?: Salon;
  created_at: string;
  updated_at: string;
}

export interface ReservacionSalonPayload {
  salon_id: number;
  precio: number;
  cantidad_horas: number;
}
