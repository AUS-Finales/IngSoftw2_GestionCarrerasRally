import { DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';

import { CarreraPublica, InscriptoPublico } from '../../core/models/portal.model';

type Etapa = 'proxima' | 'en-curso' | 'finalizada' | 'suspendida';

const ETIQUETAS: Record<Etapa, string> = {
  proxima: 'Próxima',
  'en-curso': 'En curso',
  finalizada: 'Finalizada',
  suspendida: 'Suspendida',
};

/** Fecha de hoy como 'yyyy-MM-dd' (hora local), para comparar con las del back. */
function hoy(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Calendario de carreras y tabla de inscriptos. Lo usan el portal público y el panel de gestión. */
@Component({
  selector: 'app-carreras-inscriptos',
  imports: [DatePipe],
  templateUrl: './carreras-inscriptos.html',
  styleUrl: './carreras-inscriptos.scss',
})
export class CarrerasInscriptos {
  private readonly http = inject(HttpClient);

  protected readonly carreras = signal<CarreraPublica[]>([]);
  protected readonly cargandoCarreras = signal(true);
  protected readonly errorCarreras = signal(false);

  protected readonly seleccionadaId = signal<number | null>(null);
  protected readonly seleccionada = computed(
    () => this.carreras().find((c) => c.id === this.seleccionadaId()) ?? null,
  );

  protected readonly inscriptos = signal<InscriptoPublico[]>([]);
  protected readonly cargandoInscriptos = signal(false);
  protected readonly errorInscriptos = signal(false);

  constructor() {
    this.http.get<CarreraPublica[]>('/api/publico/carreras').subscribe({
      next: (carreras) => {
        this.carreras.set(carreras);
        this.cargandoCarreras.set(false);
        // Arranca mostrando la primera carrera que no terminó (o la última, si terminaron todas)
        const inicial = carreras.find((c) => c.fechaFin >= hoy()) ?? carreras.at(-1);
        if (inicial) {
          this.seleccionar(inicial);
        }
      },
      error: () => {
        this.cargandoCarreras.set(false);
        this.errorCarreras.set(true);
      },
    });
  }

  protected seleccionar(carrera: CarreraPublica): void {
    if (carrera.id === this.seleccionadaId()) {
      return;
    }
    this.seleccionadaId.set(carrera.id);
    this.inscriptos.set([]);
    this.errorInscriptos.set(false);
    this.cargandoInscriptos.set(true);

    this.http.get<InscriptoPublico[]>(`/api/publico/carreras/${carrera.id}/inscriptos`).subscribe({
      next: (inscriptos) => {
        // Si mientras tanto eligieron otra carrera, esta respuesta ya no sirve
        if (this.seleccionadaId() === carrera.id) {
          this.inscriptos.set(inscriptos);
          this.cargandoInscriptos.set(false);
        }
      },
      error: () => {
        if (this.seleccionadaId() === carrera.id) {
          this.cargandoInscriptos.set(false);
          this.errorInscriptos.set(true);
        }
      },
    });
  }

  protected etapa(c: CarreraPublica): Etapa {
    if (c.estado === 'INACTIVO') {
      return 'suspendida';
    }
    const fecha = hoy();
    if (fecha < c.fechaInicio) {
      return 'proxima';
    }
    return fecha > c.fechaFin ? 'finalizada' : 'en-curso';
  }

  protected etiqueta(c: CarreraPublica): string {
    return ETIQUETAS[this.etapa(c)];
  }
}
