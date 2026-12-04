export interface Promocion {
  id: number;
  nombre_promocion: string;
  descripcion: string | null;
  descuento: string;
  fecha_inicio: string;
  fecha_fin: string;
  created_at: string;
  updated_at: string;
}

export interface PromocionPayload {
  nombre_promocion: string;
  descripcion?: string | null;
  descuento: number;
  fecha_inicio: string;
  fecha_fin: string;
}
