export interface Cliente {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string;
  direccion: string | null;
  created_at: string;
  updated_at: string;
}

export interface ClientePayload {
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string;
  direccion?: string | null;
}
