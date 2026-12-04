import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function textoRequerido(control: AbstractControl): ValidationErrors | null {
  const valor = control.value;
  return typeof valor === 'string' && valor.trim() === '' ? { required: true } : null;
}

export function fechaIso(control: AbstractControl): ValidationErrors | null {
  const valor = control.value;
  if (!valor) {
    return null;
  }
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor);
  if (!m) {
    return { fechaIso: true };
  }
  const [anio, mes, dia] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const fecha = new Date(anio, mes - 1, dia);
  const esReal = fecha.getFullYear() === anio && fecha.getMonth() === mes - 1 && fecha.getDate() === dia;
  return esReal ? null : { fechaIso: true };
}


export function fechaNoAnterior(otroControl: string): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const mia = control.value;
    const otra = control.parent?.get(otroControl)?.value;
    const formato = /^\d{4}-\d{2}-\d{2}$/;
    if (!formato.test(mia ?? '') || !formato.test(otra ?? '')) {
      return null;
    }
    return mia < otra ? { fechaAnterior: true } : null;
  };
}

const FORMATO_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

export function horaHm(control: AbstractControl): ValidationErrors | null {
  const valor = control.value;
  if (!valor) {
    return null;
  }
  return FORMATO_HORA.test(valor) ? null : { horaHm: true };
}

export function horaPosterior(otroControl: string): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const mia = control.value;
    const otra = control.parent?.get(otroControl)?.value;
    if (!FORMATO_HORA.test(mia ?? '') || !FORMATO_HORA.test(otra ?? '')) {
      return null;
    }
    return mia <= otra ? { horaAnterior: true } : null;
  };
}

export function hoyIso(dias = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  const dos = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
}
