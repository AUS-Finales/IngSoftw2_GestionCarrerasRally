import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';

import { Preinscripcion } from '../../core/models/inscripcion.model';
import { InscripcionesService } from '../../core/services/inscripciones.service';
import { formatearPatente, nombreCompleto } from '../../shared/inscripcion-utils';
import { PreinscripcionForm } from '../../shared/preinscripcion-form/preinscripcion-form';
import { RallyIcon } from '../../shared/rally-icon';

/** Preinscripción online (precondición del UC1): la completa la tripulación desde el portal. */
@Component({
  selector: 'app-preinscripcion-publica',
  imports: [RouterLink, RallyIcon, PreinscripcionForm],
  templateUrl: './preinscripcion-publica.html',
  styleUrl: './preinscripcion-publica.scss',
})
export class PreinscripcionPublica {
  private readonly carreras = toSignal(inject(InscripcionesService).carreras(), { initialValue: [] });

  protected readonly listo = signal<Preinscripcion | null>(null);
  protected readonly nombreCompleto = nombreCompleto;
  protected readonly formatearPatente = formatearPatente;
  protected readonly carrera = computed(() => this.carreras().find((c) => c.id === this.listo()?.carreraId) ?? null);

  protected otra(): void {
    this.listo.set(null);
  }
}
