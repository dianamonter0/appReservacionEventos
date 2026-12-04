export type EstadoSalon = 'disponible' | 'ocupado' | 'mantenimiento';

export interface Salon {
  id: number;
  nombre_salon: string;
  capacidad: number;
  ubicacion: string;
  precio_base: string;
  estado: EstadoSalon;
  created_at: string;
  updated_at: string;
}

export interface SalonPayload {
  nombre_salon: string;
  capacidad: number;
  ubicacion: string;
  precio_base: number;
  estado: EstadoSalon;
}
