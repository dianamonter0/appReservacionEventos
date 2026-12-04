import { FormBuilder, Validators } from '@angular/forms';
import { textoRequerido } from '../core/forms/validators';

/**
 * Formulario de clientes con las reglas del backend:
 * nombre y apellido (2 a 100), correo (email, máximo 150), teléfono (máximo 20),
 * dirección opcional (máximo 200).
 */
export function crearFormCliente(fb: FormBuilder) {
  return fb.nonNullable.group({
    nombre: ['', [Validators.required, textoRequerido, Validators.minLength(2), Validators.maxLength(100)]],
    apellido: ['', [Validators.required, textoRequerido, Validators.minLength(2), Validators.maxLength(100)]],
    correo: ['', [Validators.required, textoRequerido, Validators.email, Validators.maxLength(150)]],
    telefono: ['', [Validators.required, textoRequerido, Validators.maxLength(20)]],
    direccion: ['', [Validators.maxLength(200)]],
  });
}
