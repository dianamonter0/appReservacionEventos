export interface OpcionMenu {
  titulo: string;
  descripcion: string;
  url: string;
  icono: string;
}

export const OPCIONES_MENU: OpcionMenu[] = [
  { titulo: 'Inicio', descripcion: 'Resumen de la aplicación', url: '/home', icono: 'home-outline' },
  { titulo: 'Promociones', descripcion: 'Descuentos y ofertas del salón', url: '/promociones', icono: 'pricetag-outline' },
  { titulo: 'Clientes', descripcion: 'Alta y consulta de clientes', url: '/clientes', icono: 'people-outline' },
  { titulo: 'Salones', descripcion: 'Catálogo y disponibilidad', url: '/salones', icono: 'business-outline' },
  { titulo: 'Reservaciones', descripcion: 'Fechas, horarios y salones contratados', url: '/reservaciones', icono: 'calendar-outline' },
];
