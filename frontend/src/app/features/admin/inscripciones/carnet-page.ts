import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin, switchMap } from 'rxjs';

import { Carrera } from '../../../core/models/carrera.model';
import { Inscripcion } from '../../../core/models/inscripcion.model';
import { CarrerasService } from '../../../core/services/carreras.service';
import { InscripcionesService } from '../../../core/services/inscripciones.service';
import { Carnet } from '../../../shared/carnet/carnet';
import { ETIQUETA_ESTADO } from '../../../shared/inscripcion-utils';

/** Carnet de una inscripción, para verlo o reimprimirlo (UC1 pasos 10 y 12). */
@Component({
  selector: 'app-carnet-page',
  imports: [RouterLink, Carnet],
  template: `
    <div class="page-header no-imprimir">
      <a class="volver" routerLink="/admin/inscripciones" [queryParams]="{ carrera: inscripcion()?.carreraId }">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"
             stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
        Inscripciones
      </a>
      <div class="titulo">
        <h1>Carnet de la tripulación</h1>
        @if (inscripcion(); as i) {
          <span class="estado-chip" [class]="i.estado">{{ etiquetaEstado[i.estado] }}</span>
        }
      </div>
    </div>

    @if (error()) {
      <div class="message-bar no-imprimir" role="alert">{{ error() }}</div>
    }

    @if (inscripcion(); as i) {
      @if (i.estado === 'ANULADA') {
        <div class="aviso advertencia no-imprimir">Esta inscripción está anulada: el carnet no es válido.</div>
      }
      @if (carrera(); as c) {
        <div class="imprimible">
          <app-carnet [inscripcion]="i" [carrera]="c" [categoria]="categoria()" />
        </div>
        <div class="acciones no-imprimir">
          <button class="btn btn-primary" type="button" (click)="imprimir()" [disabled]="i.estado === 'ANULADA'">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"
                 aria-hidden="true"><path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z" /></svg>
            Imprimir carnet
          </button>
        </div>
      }
    } @else if (!error()) {
      <p class="muted">Cargando…</p>
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 20px;
      max-width: 640px;
    }
    .titulo {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
    }
    h1 {
      font-size: 28px;
      font-weight: 400;
      line-height: 36px;
    }
    .volver {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      margin-bottom: 8px;
      color: var(--text-2);
      text-decoration: none;
      svg {
        width: 18px;
        height: 18px;
      }
      &:hover {
        color: var(--brand-text);
      }
    }
    .acciones {
      justify-content: flex-start;
    }
  `,
})
export class CarnetPage implements OnInit {
  private readonly inscripciones = inject(InscripcionesService);
  private readonly carreras = inject(CarrerasService);

  /** :id de la ruta */
  readonly id = input.required<string>();

  protected readonly etiquetaEstado = ETIQUETA_ESTADO;
  protected readonly inscripcion = signal<Inscripcion | null>(null);
  protected readonly carrera = signal<Carrera | null>(null);
  protected readonly categoria = signal('');
  protected readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.inscripciones
      .obtener(Number(this.id()))
      .pipe(
        switchMap((i) => {
          this.inscripcion.set(i);
          return forkJoin([this.carreras.obtener(i.carreraId), this.inscripciones.categorias()]);
        }),
      )
      .subscribe({
        next: ([carrera, categorias]) => {
          this.carrera.set(carrera);
          this.categoria.set(categorias.find((c) => c.id === this.inscripcion()?.categoriaId)?.nombre ?? '');
        },
        error: (e: HttpErrorResponse) =>
          this.error.set(e.status === 404 ? 'La inscripción no existe.' : 'No se pudo cargar el carnet.'),
      });
  }

  protected imprimir(): void {
    window.print();
  }
}
