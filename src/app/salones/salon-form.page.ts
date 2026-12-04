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
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { ApiError } from '../core/api/api-error';
import { applyServerErrors } from '../core/forms/apply-server-errors';
import { SalonPayload } from '../core/models/salon';
import { SalonService } from '../core/services/salon.service';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';
import { EstadoSalon, crearFormSalon } from './salon-form';

/** Sirve para /salones/nuevo (sin id) y /salones/:id/editar (con id). */
@Component({
  selector: 'app-salon-form',
  templateUrl: 'salon-form.page.html',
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
    IonButton,
    IonSpinner,
  ],
})
export class SalonFormPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly salones = inject(SalonService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastController);

  /** Parámetro de ruta :id (llega por withComponentInputBinding). */
  readonly id = input<string>();
  readonly esEdicion = computed(() => this.id() !== undefined);
  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly errorGeneral = signal<string | null>(null);

  readonly form = crearFormSalon(this.fb);

  ngOnInit() {
    const id = this.id();
    if (id === undefined) {
      return;
    }
    const numero = Number(id);
    if (!Number.isInteger(numero) || numero < 1) {
      this.irANoEncontrado();
      return;
    }
    this.cargando.set(true);
    this.salones.get(numero).subscribe({
      next: (salon) => {
        this.form.setValue({
          nombre_salon: salon.nombre_salon,
          capacidad: Number(salon.capacidad),
          ubicacion: salon.ubicacion,
          precio_base: Number(salon.precio_base),
          estado: salon.estado as EstadoSalon,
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
    const { nombre_salon, capacidad, ubicacion, precio_base, estado } = this.form.getRawValue();
    if (capacidad === null || precio_base === null) {
      return;
    }
    const payload: SalonPayload = {
      nombre_salon: nombre_salon.trim(),
      capacidad,
      ubicacion: ubicacion.trim(),
      precio_base,
      estado,
    };
    const id = this.id();
    const peticion = id === undefined ? this.salones.create(payload) : this.salones.update(Number(id), payload);
    this.guardando.set(true);
    peticion.subscribe({
      next: async () => {
        this.guardando.set(false);
        await this.avisarExito(id === undefined ? 'Salón creado' : 'Salón actualizado');
        await this.router.navigateByUrl('/salones');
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
    this.router.navigate(['/no-encontrado'], { queryParams: { volver: '/salones' }, replaceUrl: true });
  }

  private async avisarExito(message: string) {
    const toast = await this.toasts.create({ message, color: 'success', duration: 2500, position: 'bottom' });
    await toast.present();
  }
}
