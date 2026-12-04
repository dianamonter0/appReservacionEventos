import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  AlertController,
  IonButton,
  IonButtons,
  IonContent,
  IonFab,
  IonFabButton,
  IonFooter,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonMenuButton,
  IonSpinner,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, business, trash } from 'ionicons/icons';
import { ApiError } from '../core/api/api-error';
import { Pagination } from '../core/api/api.models';
import { Reservacion } from '../core/models/reservacion';
import { ReservacionService } from '../core/services/reservacion.service';

@Component({
  selector: 'app-reservacion-list',
  templateUrl: 'reservacion-list.page.html',
  imports: [
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonIcon,
    IonContent,
    IonList,
    IonMenuButton,
    IonItem,
    IonLabel,
    IonFab,
    IonFabButton,
    IonSpinner,
    IonFooter,
  ],
})
export class ReservacionListPage {
  private readonly reservaciones = inject(ReservacionService);
  private readonly alertas = inject(AlertController);
  private readonly toasts = inject(ToastController);
  private readonly router = inject(Router);

  readonly items = signal<Reservacion[]>([]);
  readonly pagination = signal<Pagination | null>(null);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  private pagina = 1;

  constructor() {
    addIcons({ add, business, trash });
  }

  // Ionic conserva esta pantalla al navegar; recargamos cada vez que se vuelve a mostrar.
  ionViewWillEnter() {
    this.cargar(this.pagina);
  }

  /** Cantidad de salones asignados a la reservación. */
  totalSalones(reservacion: Reservacion): number {
    return reservacion.salones?.length ?? 0;
  }

  cargar(pagina: number) {
    this.cargando.set(true);
    this.error.set(null);
    this.reservaciones.list(pagina).subscribe({
      next: (page) => {
        this.pagina = page.pagination.current_page;
        this.items.set(page.items);
        this.pagination.set(page.pagination);
        this.cargando.set(false);
      },
      error: (e: ApiError) => {
        this.error.set(e.message);
        this.cargando.set(false);
      },
    });
  }

  anterior() {
    this.cargar(this.pagina - 1);
  }

  siguiente() {
    this.cargar(this.pagina + 1);
  }

  irASalones(reservacion: Reservacion, evento: Event) {
    // El botón está dentro de un ion-item con routerLink: evitamos que también navegue a editar.
    evento.preventDefault();
    evento.stopPropagation();
    this.router.navigate(['/reservaciones', reservacion.id, 'salones']);
  }

  async confirmarBorrado(reservacion: Reservacion, evento: Event) {
    evento.preventDefault();
    evento.stopPropagation();
    const cliente = reservacion.cliente ? `${reservacion.cliente.nombre} ${reservacion.cliente.apellido}` : 'este cliente';
    const alerta = await this.alertas.create({
      header: 'Eliminar reservación',
      message: `¿Eliminar la reservación de ${cliente} (${reservacion.fecha_evento})? Esta acción no se puede deshacer.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Eliminar', role: 'destructive', handler: () => this.borrar(reservacion) },
      ],
    });
    await alerta.present();
  }

  private borrar(reservacion: Reservacion) {
    this.reservaciones.remove(reservacion.id).subscribe({
      next: () => {
        this.mostrarToast('Reservación eliminada', 'success');
        // Si se vació la última página, regresamos una.
        const sigueHabiendo = this.items().length > 1 || this.pagina === 1;
        this.cargar(sigueHabiendo ? this.pagina : this.pagina - 1);
      },
      error: (e: ApiError) => {
        this.mostrarToast(e.status === 404 ? 'La reservación ya no existe' : e.message, 'danger');
        this.cargar(this.pagina);
      },
    });
  }

  private async mostrarToast(message: string, color: 'success' | 'danger') {
    // Los errores salen arriba para no tapar el botón flotante de alta.
    const position = color === 'danger' ? 'top' : 'bottom';
    const toast = await this.toasts.create({ message, color, duration: 4000, position });
    await toast.present();
  }
}
