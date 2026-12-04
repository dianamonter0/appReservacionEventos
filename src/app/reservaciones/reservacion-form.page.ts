import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { forkJoin } from 'rxjs';
import { ApiError } from '../core/api/api-error';
import { todasLasPaginas } from '../core/api/todas-las-paginas';
import { applyServerErrors } from '../core/forms/apply-server-errors';
import { Cliente } from '../core/models/cliente';
import { ReservacionPayload } from '../core/models/reservacion';
import { ClienteService } from '../core/services/cliente.service';
import { ReservacionService } from '../core/services/reservacion.service';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';
import { crearFormReservacion } from './reservacion-form';

/** Sirve para /reservaciones/nuevo (sin id) y /reservaciones/:id/editar (con id). */
@Component({
  selector: 'app-reservacion-form',
  templateUrl: 'reservacion-form.page.html',
  imports: [
    ReactiveFormsModule,
    FieldErrorComponent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonItem,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonTextarea,
    IonButton,
    IonSpinner,
  ],
})
export class ReservacionFormPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly reservaciones = inject(ReservacionService);
  private readonly clientes = inject(ClienteService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastController);

  /** Parámetro de ruta :id (llega por withComponentInputBinding). */
  readonly id = input<string>();
  readonly esEdicion = computed(() => this.id() !== undefined);
  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly errorGeneral = signal<string | null>(null);

  /** Opciones del selector de clientes. */
  readonly clientesOpciones = signal<Cliente[]>([]);

  readonly form = crearFormReservacion(this.fb);

  ngOnInit() {
    const id = this.id();
    this.cargando.set(true);

    if (id === undefined) {
      // Alta: solo hace falta la lista de clientes.
      todasLasPaginas((p) => this.clientes.list(p)).subscribe({
        next: (clientes) => {
          this.clientesOpciones.set(clientes);
          this.cargando.set(false);
        },
        error: (e: ApiError) => this.alFallar(e),
      });
      return;
    }

    const numero = Number(id);
    if (!Number.isInteger(numero) || numero < 1) {
      this.irANoEncontrado();
      return;
    }

    forkJoin({
      reservacion: this.reservaciones.get(numero),
      clientes: todasLasPaginas((p) => this.clientes.list(p)),
    }).subscribe({
      next: ({ reservacion, clientes }) => {
        this.clientesOpciones.set(clientes);
        // La API puede devolver las horas como HH:mm:ss; el formulario usa HH:mm.
        this.form.setValue({
          cliente_id: reservacion.cliente_id,
          fecha_reservacion: reservacion.fecha_reservacion.slice(0, 10),
          fecha_evento: reservacion.fecha_evento.slice(0, 10),
          hora_inicio: reservacion.hora_inicio.slice(0, 5),
          hora_fin: reservacion.hora_fin.slice(0, 5),
          estado: reservacion.estado,
          observaciones: reservacion.observaciones ?? '',
        });
        this.cargando.set(false);
      },
      error: (e: ApiError) => this.alFallar(e),
    });
  }

  guardar() {
    this.errorGeneral.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    if (v.cliente_id === null) {
      return;
    }
    const observaciones = v.observaciones.trim();
    const payload: ReservacionPayload = {
      cliente_id: v.cliente_id,
      fecha_reservacion: v.fecha_reservacion,
      fecha_evento: v.fecha_evento,
      hora_inicio: v.hora_inicio,
      hora_fin: v.hora_fin,
      estado: v.estado,
      observaciones: observaciones === '' ? null : observaciones,
    };
    const id = this.id();
    const peticion = id === undefined ? this.reservaciones.create(payload) : this.reservaciones.update(Number(id), payload);
    this.guardando.set(true);
    peticion.subscribe({
      next: async (reservacion) => {
        this.guardando.set(false);
        if (id === undefined) {
          await this.avisarExito('Reservación creada. Ahora agrega sus salones.');
          await this.router.navigateByUrl(`/reservaciones/${reservacion.id}/salones`);
        } else {
          await this.avisarExito('Reservación actualizada');
          await this.router.navigateByUrl('/reservaciones');
        }
      },
      error: (e: ApiError) => {
        this.guardando.set(false);
        this.alFallar(e);
      },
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
      this.errorGeneral.set(e.message);
    }
  }

  private irANoEncontrado() {
    this.router.navigate(['/no-encontrado'], { queryParams: { volver: '/reservaciones' }, replaceUrl: true });
  }

  private async avisarExito(message: string) {
    const toast = await this.toasts.create({ message, color: 'success', duration: 2500, position: 'bottom' });
    await toast.present();
  }
}
