import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  AlertController,
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { trash } from 'ionicons/icons';
import { forkJoin } from 'rxjs';
import { ApiError } from '../core/api/api-error';
import { todasLasPaginas } from '../core/api/todas-las-paginas';
import { applyServerErrors } from '../core/forms/apply-server-errors';
import { Reservacion, SalonDeReservacion } from '../core/models/reservacion';
import { Salon } from '../core/models/salon';
import { ReservacionService } from '../core/services/reservacion.service';
import { SalonService } from '../core/services/salon.service';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';

/** Pantalla /reservaciones/:id/salones: agrega y quita los salones de una reservación. */
@Component({
  selector: 'app-reservacion-salones',
  templateUrl: 'reservacion-salones.page.html',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    FieldErrorComponent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonItem,
    IonLabel,
    IonList,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonButton,
    IonIcon,
    IonSpinner,
  ],
})
export class ReservacionSalonesPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly reservaciones = inject(ReservacionService);
  private readonly salonesApi = inject(SalonService);
  private readonly router = inject(Router);
  private readonly alertas = inject(AlertController);
  private readonly toasts = inject(ToastController);

  /** Parámetro de ruta :id (llega por withComponentInputBinding). */
  readonly id = input.required<string>();
  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly errorGeneral = signal<string | null>(null);
  readonly reservacion = signal<Reservacion | null>(null);
  /** Todos los salones del sistema (para el selector). */
  readonly todos = signal<Salon[]>([]);

  /** Salones que ya tiene la reservación. */
  readonly asignados = computed<SalonDeReservacion[]>(() => this.reservacion()?.salones ?? []);
  /** Salones que todavía se pueden agregar. */
  readonly opciones = computed(() => {
    const usados = new Set(this.asignados().map((s) => s.id));
    return this.todos().filter((s) => !usados.has(s.id));
  });
  readonly total = computed(() => this.asignados().reduce((suma, s) => suma + this.subtotalNumero(s), 0));

  readonly form = this.fb.nonNullable.group({
    salon_id: this.fb.control<number | null>(null, Validators.required),
    precio: this.fb.control<number | null>(null, [Validators.required, Validators.min(0)]),
    cantidad_horas: this.fb.control<number | null>(1, [
      Validators.required,
      Validators.min(1),
      Validators.pattern(/^\d+$/),
    ]),
  });

  constructor() {
    addIcons({ trash });
    // Al elegir un salón se propone su precio base; el usuario puede cambiarlo.
    this.form.controls.salon_id.valueChanges.subscribe((salonId) => {
      const salon = this.todos().find((s) => s.id === salonId);
      if (salon) {
        this.form.controls.precio.setValue(Number(salon.precio_base));
      }
    });
  }

  private get numero(): number {
    return Number(this.id());
  }

  ngOnInit() {
    if (!Number.isInteger(this.numero) || this.numero < 1) {
      this.irANoEncontrado();
      return;
    }
    this.cargando.set(true);
    forkJoin({
      reservacion: this.reservaciones.get(this.numero),
      salones: todasLasPaginas((p) => this.salonesApi.list(p)),
    }).subscribe({
      next: ({ reservacion, salones }) => {
        this.reservacion.set(reservacion);
        this.todos.set(salones);
        this.cargando.set(false);
      },
      error: (e: ApiError) => this.alFallar(e),
    });
  }

  subtotalNumero(salon: SalonDeReservacion): number {
    return Number(salon.precio) * salon.cantidad_horas;
  }

  dinero(valor: number): string {
    return valor.toFixed(2);
  }

  agregar() {
    this.errorGeneral.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { salon_id, precio, cantidad_horas } = this.form.getRawValue();
    if (salon_id === null || precio === null || cantidad_horas === null) {
      return;
    }
    this.guardando.set(true);
    this.reservaciones.agregarSalon(this.numero, { salon_id, precio, cantidad_horas }).subscribe({
      next: async () => {
        this.guardando.set(false);
        this.form.reset({ salon_id: null, precio: null, cantidad_horas: 1 });
        await this.avisar('Salón agregado', 'success');
        this.recargar();
      },
      error: (e: ApiError) => {
        this.guardando.set(false);
        this.alFallar(e);
      },
    });
  }

  async confirmarQuitar(salon: SalonDeReservacion) {
    const alerta = await this.alertas.create({
      header: 'Quitar salón',
      message: `¿Quitar "${salon.nombre_salon}" de esta reservación?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Quitar', role: 'destructive', handler: () => this.quitar(salon) },
      ],
    });
    await alerta.present();
  }

  private quitar(salon: SalonDeReservacion) {
    this.reservaciones.quitarSalon(this.numero, salon.id).subscribe({
      next: async () => {
        await this.avisar('Salón quitado', 'success');
        this.recargar();
      },
      error: async (e: ApiError) => {
        await this.avisar(e.status === 404 ? 'El salón ya no está en la reservación' : e.message, 'danger');
        this.recargar();
      },
    });
  }

  /** Vuelve a pedir la reservación para refrescar su lista de salones. */
  private recargar() {
    this.reservaciones.get(this.numero).subscribe({
      next: (reservacion) => this.reservacion.set(reservacion),
      error: (e: ApiError) => this.alFallar(e),
    });
  }

  private alFallar(e: ApiError) {
    this.cargando.set(false);
    if (e.status === 404) {
      this.irANoEncontrado();
    } else if (e.status === 422 && e.fieldErrors) {
      const sueltos = applyServerErrors(this.form, e.fieldErrors);
      this.errorGeneral.set(sueltos.length > 0 ? sueltos.join(' ') : null);
    } else {
      // 409 (salón repetido) y cualquier otro error: mensaje del servidor tal cual.
      this.errorGeneral.set(e.message);
    }
  }

  private irANoEncontrado() {
    this.router.navigate(['/no-encontrado'], { queryParams: { volver: '/reservaciones' }, replaceUrl: true });
  }

  private async avisar(message: string, color: 'success' | 'danger') {
    const toast = await this.toasts.create({ message, color, duration: 3000, position: color === 'danger' ? 'top' : 'bottom' });
    await toast.present();
  }
}
