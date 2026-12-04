import { FormBuilder, Validators } from '@angular/forms';
import { textoRequerido } from '../core/forms/validators';

export type EstadoSalon = 'disponible' | 'ocupado' | 'mantenimiento';

/**
 * Formulario de salones con las reglas del backend:
 * nombre_salon (3 a 100), capacidad (entero, mínimo 1), ubicacion (3 a 150),
 * precio_base (número, mínimo 0) y estado (disponible, ocupado o mantenimiento).
 */
export function crearFormSalon(fb: FormBuilder) {
  return fb.nonNullable.group({
    nombre_salon: ['', [Validators.required, textoRequerido, Validators.minLength(3), Validators.maxLength(100)]],
    capacidad: fb.control<number | null>(null, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]),
    ubicacion: ['', [Validators.required, textoRequerido, Validators.minLength(3), Validators.maxLength(150)]],
    precio_base: fb.control<number | null>(0, [Validators.required, Validators.min(0)]),
    estado: fb.nonNullable.control<EstadoSalon>('disponible', Validators.required),
  });
}
