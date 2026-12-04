import { FormBuilder, Validators } from '@angular/forms';
import { fechaIso, fechaNoAnterior, horaHm, horaPosterior, hoyIso } from '../core/forms/validators';
import type { EstadoReservacion } from '../core/models/reservacion';

/**
 * Formulario de reservaciones con las reglas del backend:
 * cliente obligatorio, fechas YYYY-MM-DD (el evento no puede ser anterior a la reservación),
 * horas HH:mm (la final debe ser posterior a la inicial), estado y observaciones opcionales.
 */
export function crearFormReservacion(fb: FormBuilder) {
  const form = fb.nonNullable.group({
    cliente_id: fb.control<number | null>(null, Validators.required),
    fecha_reservacion: [hoyIso(), [Validators.required, fechaIso]],
    fecha_evento: [hoyIso(7), [Validators.required, fechaIso, fechaNoAnterior('fecha_reservacion')]],
    hora_inicio: ['10:00', [Validators.required, horaHm]],
    hora_fin: ['14:00', [Validators.required, horaHm, horaPosterior('hora_inicio')]],
    estado: fb.nonNullable.control<EstadoReservacion>('pendiente', Validators.required),
    observaciones: [''],
  });

  // Al cambiar un dato hay que volver a comprobar el que depende de él.
  form.controls.fecha_reservacion.valueChanges.subscribe(() => form.controls.fecha_evento.updateValueAndValidity());
  form.controls.hora_inicio.valueChanges.subscribe(() => form.controls.hora_fin.updateValueAndValidity());

  return form;
}
