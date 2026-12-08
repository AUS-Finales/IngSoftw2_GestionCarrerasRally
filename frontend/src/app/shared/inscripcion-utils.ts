import { AbstractControl, ValidationErrors } from '@angular/forms';

import { EstadoInscripcion, Persona } from '../core/models/inscripcion.model';

/** Nombres de los estados tal como figuran en el caso de uso. */
export const ETIQUETA_ESTADO: Record<EstadoInscripcion, string> = {
  INSCRIPTA: 'Inscripta',
  PENDIENTE_FICHA_TECNICA: 'Pendiente de ficha técnica',
  PENDIENTE_PAGO: 'Pendiente de pago',
  PENDIENTE_CARNET_QR: 'Pendiente de carnet con QR',
  ANULADA: 'Anulada',
};

/** "ab 123 cd" → "AB123CD" (así la guarda el back). */
export function normalizarPatente(valor: string): string {
  return (valor ?? '').toUpperCase().replace(/\s/g, '');
}

/** Mercosur (AA 111 AA) o sistema anterior (AAA 111). */
export function patenteValida(control: AbstractControl<string>): ValidationErrors | null {
  const patente = normalizarPatente(control.value);
  return patente === '' || /^([A-Z]{2}\d{3}[A-Z]{2}|[A-Z]{3}\d{3})$/.test(patente) ? null : { patente: true };
}

/** "AB123CD" → "AB 123 CD"; "ABC123" → "ABC 123". */
export function formatearPatente(valor: string): string {
  const p = normalizarPatente(valor);
  if (/^[A-Z]{2}\d{3}[A-Z]{2}$/.test(p)) {
    return `${p.slice(0, 2)} ${p.slice(2, 5)} ${p.slice(5)}`;
  }
  if (/^[A-Z]{3}\d{3}$/.test(p)) {
    return `${p.slice(0, 3)} ${p.slice(3)}`;
  }
  return p;
}

/** Saca puntos y espacios: "30.123.456" → "30123456". */
export function limpiarDni(valor: string): string {
  return (valor ?? '').replace(/[.\s]/g, '');
}

/** El DNI tiene que tener 7 u 8 números (se aceptan puntos). */
export function dniValido(control: AbstractControl<string>): ValidationErrors | null {
  const dni = limpiarDni(control.value);
  return dni === '' || /^\d{7,8}$/.test(dni) ? null : { dni: true };
}

export function nombreCompleto(p: Persona): string {
  return `${p.nombre} ${p.apellido}`;
}

/** "A" + POSITIVO → "A+". */
export function grupoSanguineo(p: Pick<Persona, 'tipoSanguineo' | 'factorRH'>): string {
  return `${p.tipoSanguineo}${p.factorRH === 'POSITIVO' ? '+' : '−'}`;
}
