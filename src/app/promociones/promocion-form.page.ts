import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { ApiError } from '../core/api/api-error';
import { applyServerErrors } from '../core/forms/apply-server-errors';
import { fechaIso, fechaNoAnterior, hoyIso, textoRequerido } from '../core/forms/validators';
import { PromocionPayload } from '../core/models/promocion';
import { PromocionService } from '../core/services/promocion.service';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';

@Component({
  selector: 'app-promocion-form',
  templateUrl: 'promocion-form.page.html',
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
    IonTextarea,
    IonButton,
    IonSpinner,
  ],
})
export class PromocionFormPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly promociones = inject(PromocionService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastController);

  readonly id = input<string>();
  readonly esEdicion = computed(() => this.id() !== undefined);

  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly errorGeneral = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    nombre_promocion: ['', [Validators.required, textoRequerido, Validators.minLength(3), Validators.maxLength(150)]],
    descripcion: [''],
    descuento: ['', [Validators.required, Validators.min(0), Validators.max(100), Validators.pattern(/^\d{1,3}(\.\d{1,2})?$/)]],
    fecha_inicio: [hoyIso(), [Validators.required, fechaIso]],
    fecha_fin: [hoyIso(30), [Validators.required, fechaIso, fechaNoAnterior('fecha_inicio')]],
  });

  constructor() {
    this.form.controls.fecha_inicio.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.form.controls.fecha_fin.updateValueAndValidity());
  }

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
    this.promociones.get(numero).subscribe({
      next: (promocion) => {
        this.form.setValue({
          nombre_promocion: promocion.nombre_promocion,
          descripcion: promocion.descripcion ?? '',
          descuento: promocion.descuento,
          fecha_inicio: promocion.fecha_inicio,
          fecha_fin: promocion.fecha_fin,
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
    const payload: PromocionPayload = {
      nombre_promocion: v.nombre_promocion.trim(),
      descripcion: v.descripcion.trim() === '' ? null : v.descripcion.trim(),
      descuento: Number(v.descuento),
      fecha_inicio: v.fecha_inicio,
      fecha_fin: v.fecha_fin,
    };
    const id = this.id();
    const peticion = id === undefined ? this.promociones.create(payload) : this.promociones.update(Number(id), payload);

    this.guardando.set(true);
    peticion.subscribe({
      next: async () => {
        this.guardando.set(false);
        await this.avisarExito(id === undefined ? 'Promoción creada' : 'Promoción actualizada');
        await this.router.navigateByUrl('/promociones');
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
    this.router.navigate(['/no-encontrado'], { queryParams: { volver: '/promociones' }, replaceUrl: true });
  }

  private async avisarExito(message: string) {
    const toast = await this.toasts.create({ message, color: 'success', duration: 2500, position: 'bottom' });
    await toast.present();
  }
}
