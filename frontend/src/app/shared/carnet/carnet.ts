import { DatePipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import qrcode from 'qrcode-generator';

import { Inscripcion } from '../../core/models/inscripcion.model';
import { CarreraPublica } from '../../core/models/portal.model';
import { formatearPatente, grupoSanguineo, nombreCompleto } from '../inscripcion-utils';
import { RallyIcon } from '../rally-icon';

/** Lo que el carnet necesita de la carrera (sirve la pública o la del panel). */
export type DatosCarrera = Pick<
  CarreraPublica,
  'nombre' | 'campeonato' | 'localidad' | 'provincia' | 'fechaInicio' | 'fechaFin'
>;

/** Cantidad de casillas para que los oficiales registren el paso por cada punto de control. */
const PUNTOS_DE_CONTROL = 8;

/**
 * Carnet de la tripulación (UC1 paso 10): número de competidor, datos de la competencia,
 * casillas para los puntos de control e identificación mediante QR.
 */
@Component({
  selector: 'app-carnet',
  imports: [DatePipe, RallyIcon],
  templateUrl: './carnet.html',
  styleUrl: './carnet.scss',
})
export class Carnet {
  readonly inscripcion = input.required<Inscripcion>();
  readonly carrera = input.required<DatosCarrera>();
  readonly categoria = input('');

  protected readonly puntos = Array.from({ length: PUNTOS_DE_CONTROL }, (_, i) => i + 1);
  protected readonly nombreCompleto = nombreCompleto;
  protected readonly grupoSanguineo = grupoSanguineo;
  protected readonly patente = computed(() => formatearPatente(this.inscripcion().vehiculo.patente));

  /** Imagen del QR, o null si no se pudo generar (UC1 10a: carnet básico sin QR). */
  protected readonly qr = computed(() => {
    const i = this.inscripcion();

    if (!i.carnetQrGenerado) {return null;}

    const contenido = JSON.stringify({
      inscripcion: i.id,
      carrera: i.carreraId,
      numero: i.numeroCompetidor,
      patente: i.vehiculo.patente,
      piloto: i.tripulacion.piloto.dni,
      navegante: i.tripulacion.navegante.dni,
    });
    try {
      const codigo = qrcode(0, 'M');
      codigo.addData(contenido);
      codigo.make();
      return codigo.createDataURL(4, 2);
    } catch {
      return null;
    }
  });
}
