import { Component, computed, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl } from '@angular/forms';
import { startWith, switchMap } from 'rxjs';

@Component({
  selector: 'app-field-error',
  template: `
    @if (mensaje(); as texto) {
      <span class="app-field-error">{{ texto }}</span>
    }
  `,
})
export class FieldErrorComponent {
  readonly control = input.required<AbstractControl>();

  private readonly cambios = toSignal(
    toObservable(this.control).pipe(switchMap((c) => c.events.pipe(startWith(null)))),
  );

  readonly mensaje = computed(() => {
    this.cambios();
    const control = this.control();
    if (!control.errors || !(control.touched || control.dirty)) {
      return null;
    }
    const e = control.errors;
    if (e['server']) return e['server'] as string;
    if (e['required']) return 'Este campo es obligatorio.';
    if (e['email']) return 'Escribe un correo válido.';
    if (e['minlength']) return `Escribe al menos ${e['minlength'].requiredLength} caracteres.`;
    if (e['maxlength']) return `Escribe máximo ${e['maxlength'].requiredLength} caracteres.`;
    if (e['pattern']) return 'Escribe un número entero.';
    if (e['min']) return `El valor mínimo es ${e['min'].min}.`;
    if (e['max']) return `El valor máximo es ${e['max'].max}.`;
    if (e['fechaIso']) return 'Escribe una fecha válida (AAAA-MM-DD).';
    if (e['fechaAnterior']) return 'La fecha no puede ser anterior a la fecha de inicio.';
    if (e['horaHm']) return 'Escribe una hora válida (HH:mm).';
    if (e['horaAnterior']) return 'La hora final debe ser posterior a la hora de inicio.';
    return 'El valor no es válido.';
  });
}
