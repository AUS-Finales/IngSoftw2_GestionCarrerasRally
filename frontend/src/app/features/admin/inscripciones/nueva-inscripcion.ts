import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin, startWith } from 'rxjs';

import {
  Categoria,
  EstadoInscripcion,
  Inscripcion,
  Persona,
  Preinscripcion,
} from '../../../core/models/inscripcion.model';
import { CarreraPublica } from '../../../core/models/portal.model';
import { InscripcionesService } from '../../../core/services/inscripciones.service';
import { Carnet } from '../../../shared/carnet/carnet';
import {
  ETIQUETA_ESTADO,
  dniValido,
  formatearPatente,
  grupoSanguineo,
  limpiarDni,
  nombreCompleto,
  normalizarPatente,
  patenteValida,
} from '../../../shared/inscripcion-utils';
import { PreinscripcionForm } from '../../../shared/preinscripcion-form/preinscripcion-form';

type Paso = 'buscar' | 'preinscribir' | 'verificar' | 'listo';

/** UC1 5a: mensaje cuando un dato de la documentación no coincide con la preinscripción. */
const NO_COINCIDE = 'El dato ingresado no coincide con lo registrado en la preinscripción';

/**
 * UC1 - Inscripción de una tripulación a una competencia (mesa de inscripción).
 * Pasos: buscar la preinscripción por patente → verificar documentación, ficha y pago →
 * confirmar → carnet y credenciales.
 */
@Component({
  selector: 'app-nueva-inscripcion',
  imports: [ReactiveFormsModule, RouterLink, Carnet, PreinscripcionForm],
  templateUrl: './nueva-inscripcion.html',
  styleUrl: './nueva-inscripcion.scss',
})
export class NuevaInscripcion implements OnInit {
  private readonly api = inject(InscripcionesService);
  private readonly fb = inject(NonNullableFormBuilder);

  /** ?carrera=ID para dejar la carrera elegida al llegar desde el listado. */
  readonly carrera = input<string>();

  protected readonly paso = signal<Paso>('buscar');
  protected readonly carreras = signal<CarreraPublica[] | null>(null);
  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly error = signal<string | null>(null);
  protected readonly cargando = signal(false);

  protected readonly etiquetaEstado = ETIQUETA_ESTADO;
  protected readonly nombreCompleto = nombreCompleto;
  protected readonly grupoSanguineo = grupoSanguineo;
  protected readonly formatearPatente = formatearPatente;
  protected readonly mensajeNoCoincide = NO_COINCIDE;
  protected readonly editandoPre = signal(false);

  protected readonly PRECIO_INSCRIPCION = 300000; //HARDCODEADO 

  // ---------- Paso 3: búsqueda por patente ----------
  protected readonly busqueda = this.fb.group({
    carreraId: [null as number | null, Validators.required],
    patente: ['', [Validators.required, patenteValida]],
  });
  /** 3a: patente buscada que no tiene preinscripción. */
  protected readonly noEncontrada = signal<string | null>(null);
  /** La patente ya está inscripta en esta competencia. */
  protected readonly yaInscripta = signal<Inscripcion | null>(null);

  // ---------- Pasos 4 a 7: verificación, pago y confirmación ----------
  protected readonly pre = signal<Preinscripcion | null>(null);
  protected readonly verificacion = this.fb.group({
    dniPiloto: ['', [Validators.required, dniValido]],
    dniNavegante: ['', [Validators.required, dniValido]],
    fichaTecnica: [false],
    importe: [null as number | null, Validators.min(0)],
    numeroCompetidor: [null as number | null, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]],
  });
  private readonly valoresVerificacion = toSignal(
    this.verificacion.valueChanges.pipe(startWith(this.verificacion.getRawValue())),
    { requireSync: true },
  );

  /** Estado con el que va a quedar la inscripción, según lo que marca el administrador. */
  protected readonly estadoResultante = computed<EstadoInscripcion>(() => {
    const v = this.valoresVerificacion();
    if (!v.fichaTecnica) {
      return 'PENDIENTE_FICHA_TECNICA'; // 5b
    }
    if (!v.importe || v.importe <= this.PRECIO_INSCRIPCION) {
      return 'PENDIENTE_PAGO'; // 6a
    }
    return 'INSCRIPTA';
  });

  // ---------- Pasos 8 a 12: resultado ----------
  protected readonly inscripcion = signal<Inscripcion | null>(null);

  protected readonly carreraElegida = computed(() => {
    const id = this.pre()?.carreraId ?? this.inscripcion()?.carreraId;
    return this.carreras()?.find((c) => c.id === id) ?? null;
  });

  protected readonly categoriaNombre = computed(() => {
    const id = this.pre()?.categoriaId ?? this.inscripcion()?.categoriaId;
    return this.categorias().find((c) => c.id === id)?.nombre ?? '';
  });

  ngOnInit(): void {
    forkJoin([this.api.carrerasHabilitadas(), this.api.categorias()]).subscribe({
      next: ([carreras, categorias]) => {
        this.carreras.set(carreras.filter(c => c.estado === 'ACTIVO'));
        this.categorias.set(categorias);
        const inicial = Number(this.carrera());
        if (carreras.some((c) => c.id === inicial)) {
          this.busqueda.controls.carreraId.setValue(inicial);
        }
      },
      error: () => this.error.set('No se pudieron cargar las carreras. Probá recargar la página.'),
    });
  }

  protected invalido(control: { invalid: boolean; touched: boolean }): boolean {
    return control.invalid && control.touched;
  }

  protected aMayusculas(evento: Event): void {
    const campo = evento.target as HTMLInputElement;
    this.busqueda.controls.patente.setValue(campo.value.toUpperCase(), { emitEvent: false });
  }

  // ---------- Paso 3 ----------

  protected buscar(): void {
    this.limpiar();
    if (this.busqueda.invalid) {
      this.busqueda.markAllAsTouched();
      return;
    }
    const carreraId = this.busqueda.controls.carreraId.value!;
    const patente = normalizarPatente(this.busqueda.controls.patente.value);

    this.cargando.set(true);
    this.api.buscarPreinscripcion(carreraId, patente).subscribe({
      next: (pre) => {
        this.cargando.set(false);
        this.irAVerificar(pre);
      },
      error: (e: HttpErrorResponse) => {
        if (e.status !== 404) {
          this.mostrarError(e);
          return;
        }
        // Puede que no esté preinscripta porque ya se inscribió (la preinscripción se borra al inscribir)
        this.api.listar(carreraId).subscribe({
          next: (inscripciones) => {
            this.cargando.set(false);
            const existente = inscripciones.find((i) => i.vehiculo.patente === patente && i.estado !== 'ANULADA');
            if (existente) {
              this.yaInscripta.set(existente);
            } else {
              this.noEncontrada.set(formatearPatente(patente)); // 3a.1
            }
          },
          error: (err: HttpErrorResponse) => this.mostrarError(err),
        });
      },
    });
  }

  /** 3a.2: registrar la preinscripción en el momento. */
  protected registrarPreinscripcion(): void {
    this.limpiar();
    this.paso.set('preinscribir');
  }

  /** 3a.3 / 3a.4: se generó la preinscripción, sigue en el paso 4. */
  protected preinscripcionRegistrada(pre: Preinscripcion): void {
    this.irAVerificar(pre);
  }

  protected volverABuscar(): void {
    this.limpiar();
    this.editandoPre.set(false);
    this.pre.set(null);
    this.paso.set('buscar');
  }

  // ---------- Pasos 4 a 7 ----------

  private irAVerificar(pre: Preinscripcion): void {
    this.limpiar();
    this.editandoPre.set(false)
    this.pre.set(pre);
    this.verificacion.reset({ dniPiloto: '', dniNavegante: '', fichaTecnica: false, importe: null, numeroCompetidor: null });
    this.paso.set('verificar');

    // Paso 8: el sistema propone el próximo número de competidor libre (el administrador lo puede cambiar)
    this.api.listar(pre.carreraId).subscribe((inscripciones) => {
      const usados = inscripciones.map((i) => i.numeroCompetidor);
      const siguiente = usados.length ? Math.max(...usados) + 1 : 1;
      if (this.verificacion.controls.numeroCompetidor.value === null) {
        this.verificacion.controls.numeroCompetidor.setValue(siguiente);
      }
    });
  }

  /** 5a: el DNI de la documentación presentada tiene que coincidir con la preinscripción. */
  protected noCoincide(campo: 'dniPiloto' | 'dniNavegante'): boolean {
    const control = this.verificacion.controls[campo];
    const pre = this.pre();
    if (!pre || control.invalid || !control.touched) {
      return false;
    }
    const persona: Persona = campo === 'dniPiloto' ? pre.tripulacion.piloto : pre.tripulacion.navegante;
    return limpiarDni(control.value) !== persona.dni;
  }

  /** El admin corrige los datos de la preinscripción y vuelve al paso 'verificar'. */
  protected preinscripcionCorregida(pre: Preinscripcion): void {
    this.pre.set(pre);
    this.editandoPre.set(false);
  }

  protected confirmar(): void {
    this.limpiar();
    const pre = this.pre();
    if (!pre) {
      return;
    }
    this.verificacion.markAllAsTouched();
    if (this.verificacion.invalid || this.noCoincide('dniPiloto') || this.noCoincide('dniNavegante')) {
      return;
    }
    const v = this.verificacion.getRawValue();
    this.cargando.set(true);
    this.api
      .inscribir({
        carreraId: pre.carreraId,
        preinscripcionId: pre.id,
        numeroCompetidor: v.numeroCompetidor!,
        importePago: v.importe,
        fichaTecnicaPresentada: v.fichaTecnica,
      })
      .subscribe({
        next: (inscripcion) => {
          this.cargando.set(false);
          this.inscripcion.set(inscripcion);
          this.paso.set('listo');
        },
        error: (e: HttpErrorResponse) => this.mostrarError(e),
      });
  }

  // ---------- Paso 12 ----------

  protected imprimir(): void {
    window.print();
  }

  protected nuevaInscripcion(): void {
    const carreraId = this.inscripcion()?.carreraId ?? null;
    this.limpiar();
    this.pre.set(null);
    this.inscripcion.set(null);
    this.busqueda.reset({ carreraId, patente: '' });
    this.paso.set('buscar');
  }

  // ---------- Mensajes ----------

  private mostrarError(e: HttpErrorResponse): void {
    this.cargando.set(false);
    this.error.set(e.error?.error ?? 'No se pudo completar la operación. Intentá de nuevo en unos segundos.');
  }

  private limpiar(): void {
    this.error.set(null);
    this.noEncontrada.set(null);
    this.yaInscripta.set(null);
  }
}
