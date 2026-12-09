import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import { Categoria, EstadoInscripcion, Inscripcion } from '../../../core/models/inscripcion.model';
import { CarreraPublica } from '../../../core/models/portal.model';
import { InscripcionesService } from '../../../core/services/inscripciones.service';
import { ETIQUETA_ESTADO, formatearPatente, nombreCompleto } from '../../../shared/inscripcion-utils';

type Dialogo = { tipo: 'pago' | 'anular'; inscripcion: Inscripcion };

/** Fecha de hoy como 'yyyy-MM-dd'. */
function hoy(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * Inscripciones de una carrera. Desde acá el administrador revisa las pendientes (UC1):
 * regulariza ficha técnica (5b.1) o pago (6a.1), reintenta el carnet con QR (10a.1) o anula (5b.2 / 6a.2).
 */
@Component({
  selector: 'app-inscripciones',
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink],
  templateUrl: './inscripciones.html',
  styleUrl: './inscripciones.scss',
  host: {
    '(document:keydown.escape)': 'cerrarDialogo()',
  },
})
export class Inscripciones implements OnInit {
  private readonly api = inject(InscripcionesService);

  /** ?carrera=ID */
  readonly carrera = input<string>();

  protected readonly etiquetaEstado = ETIQUETA_ESTADO;
  protected readonly nombreCompleto = nombreCompleto;
  protected readonly formatearPatente = formatearPatente;
  protected readonly estados = Object.keys(ETIQUETA_ESTADO) as EstadoInscripcion[];

  protected readonly carreras = signal<CarreraPublica[] | null>(null);
  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly carreraId = signal<number | null>(null);
  protected readonly filtroEstado = signal<EstadoInscripcion | 'PENDIENTES' | ''>('');

  protected readonly inscripciones = signal<Inscripcion[] | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly exito = signal<string | null>(null);
  protected readonly procesando = signal<number | null>(null);

  protected readonly dialogo = signal<Dialogo | null>(null);
  protected readonly importe = new FormControl<number | null>(null, [Validators.required, Validators.min(0.01)]);

  protected readonly carreraElegida = computed(() => this.carreras()?.find((c) => c.id === this.carreraId()) ?? null);

  //PRECIO HARDCODEADO, YA QUE LA VARIABLE PERTENECE AL CASO DE USO: ABM DE CAMPEONATOS
  protected readonly PRECIO_INSCRIPCION = 300000;

  protected faltaPago(i: Inscripcion): boolean {
    return i.estado !== 'ANULADA' && (i.importePago ?? 0) < this.PRECIO_INSCRIPCION;
  }

  protected faltante(d: Dialogo): number {
    const pagado = this.importe.value ?? 0;
    return Math.max(0, this.PRECIO_INSCRIPCION - pagado);
  }

  protected readonly visibles = computed(() => {
    const filtro = this.filtroEstado();
    return (this.inscripciones() ?? [])
      .filter((i) =>
        filtro === '' ? true : filtro === 'PENDIENTES' ? i.estado.startsWith('PENDIENTE') : i.estado === filtro,
      )
      .sort((a, b) => a.numeroCompetidor - b.numeroCompetidor);
  });

  protected readonly resumen = computed(() => {
    const lista = this.inscripciones() ?? [];
    return {
      inscriptas: lista.filter((i) => i.estado === 'INSCRIPTA').length,
      pendientes: lista.filter((i) => i.estado.startsWith('PENDIENTE')).length,
      anuladas: lista.filter((i) => i.estado === 'ANULADA').length,
    };
  });

  ngOnInit(): void {
    forkJoin([this.api.carreras(), this.api.categorias()]).subscribe({
      next: ([carreras, categorias]) => {
        this.carreras.set(carreras);
        this.categorias.set(categorias);
        const pedida = carreras.find((c) => c.id === Number(this.carrera()));
        const inicial = pedida ?? carreras.find((c) => c.estado === 'ACTIVO' && c.fechaFin >= hoy()) ?? carreras.at(-1);
        if (inicial) {
          this.elegirCarrera(String(inicial.id));
        }
      },
      error: () => this.error.set('No se pudieron cargar las carreras. Probá recargar la página.'),
    });
  }

  protected elegirCarrera(valor: string): void {
    const id = valor ? Number(valor) : null;
    this.carreraId.set(id);
    this.inscripciones.set(null);
    this.limpiar();
    if (id !== null) {
      this.api.listar(id).subscribe({
        next: (lista) => {
          if (this.carreraId() === id) {
            this.inscripciones.set(lista);
          }
        },
        error: (e: HttpErrorResponse) => this.mostrarError(e),
      });
    }
  }

  protected elegirEstado(valor: string): void {
    this.filtroEstado.set(valor as EstadoInscripcion | 'PENDIENTES' | '');
  }

  protected categoria(id: number): string {
    return this.categorias().find((c) => c.id === id)?.nombre ?? '';
  }

  // ---------- Regularización de pendientes ----------

  /** 5b.1: la tripulación presentó la ficha firmada por los inspectores. */
  protected registrarFicha(i: Inscripcion): void {
    this.ejecutar(i, this.api.registrarFichaTecnica(i.id, true), (r) =>
      `Se registró la ficha técnica de la inscripción N° ${r.numeroCompetidor}. Estado: "${ETIQUETA_ESTADO[r.estado]}".`,
    );
  }

  /** 10a.1: se reintenta generar el carnet con QR. */
  protected reintentarCarnet(i: Inscripcion): void {
    this.ejecutar(i, this.api.regenerarCarnet(i.id), (r) =>
      `El carnet con QR de la inscripción N° ${r.numeroCompetidor} se generó correctamente. ` +
      'Avisale a la tripulación que retire el carnet definitivo por la administración.',
    );
  }

  protected pedirPago(i: Inscripcion): void {
    this.limpiar();
    this.importe.reset(i.importePago ?? 0);
    this.dialogo.set({ tipo: 'pago', inscripcion: i });
  }

  protected pedirAnulacion(i: Inscripcion): void {
    this.limpiar();
    this.dialogo.set({ tipo: 'anular', inscripcion: i });
  }

  protected cerrarDialogo(): void {
    this.dialogo.set(null);
  }

  protected confirmarDialogo(): void {
    const d = this.dialogo();
    if (!d) {
      return;
    }
    if (d.tipo === 'pago') {
      // 6a.1
      if (this.importe.invalid) {
        this.importe.markAsTouched();
        return;
      }
      this.dialogo.set(null);
      this.ejecutar(d.inscripcion, this.api.registrarPago(d.inscripcion.id, this.importe.value!), (r) =>
        `Se registró el pago de la inscripción N° ${r.numeroCompetidor}. Estado: "${ETIQUETA_ESTADO[r.estado]}".`,
      );
    } else {
      // 5b.2 / 6a.2
      this.dialogo.set(null);
      this.ejecutar(d.inscripcion, this.api.anular(d.inscripcion.id), (r) =>
        `La inscripción N° ${r.numeroCompetidor} fue anulada.` +
        (r.importePago > 0 ? ' Gestioná la devolución del importe abonado a la tripulación.' : ''),
      );
    }
  }

  private ejecutar(
    i: Inscripcion,
    llamada: ReturnType<InscripcionesService['anular']>,
    mensaje: (r: Inscripcion) => string,
  ): void {
    this.limpiar();
    this.procesando.set(i.id);
    llamada.subscribe({
      next: (r) => {
        this.procesando.set(null);
        this.inscripciones.update((lista) => (lista ?? []).map((x) => (x.id === r.id ? r : x)));
        this.exito.set(mensaje(r));
      },
      error: (e: HttpErrorResponse) => this.mostrarError(e),
    });
  }

  private mostrarError(e: HttpErrorResponse): void {
    this.procesando.set(null);
    this.error.set(e.error?.error ?? 'No se pudo completar la operación. Intentá de nuevo en unos segundos.');
  }

  private limpiar(): void {
    this.error.set(null);
    this.exito.set(null);
  }
}
