import { DatePipe, NgTemplateOutlet } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, input, signal } from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import { Campeonato, Carrera, CarreraRequest, Localidad } from '../../../core/models/carrera.model';
import { CarrerasService } from '../../../core/services/carreras.service';

export type OperacionCarrera = 'consulta' | 'alta' | 'modificacion' | 'baja';

/** Mensajes del caso de uso UC2, copiados textualmente. */
const MENSAJES = {
  campeonato: 'El campo Campeonato es obligatorio o contiene un valor incorrecto',
  nombre: 'El campo Nombre es obligatorio o contiene un valor incorrecto',
  localidad: 'El campo Localidad es obligatorio o contiene un valor incorrecto',
  fechaInicio: 'El campo Fecha de Inicio es obligatorio o contiene un valor incorrecto',
  fechaFin: 'El campo Fecha de Fin es obligatorio o contiene un valor incorrecto',
  fechaFinAnterior: 'La Fecha de Fin no puede ser anterior a la Fecha de Inicio',
  advertenciaInscriptas: 'La Carrera tiene Tripulaciones inscriptas. ¿Desea continuar con la modificación?',
  conResultados: 'La Carrera ya tiene resultados registrados y no puede modificarse',
  noPuedeBaja: 'La Carrera tiene Tripulaciones inscriptas o resultados registrados y no puede darse de baja',
  yaDadaDeBaja: 'La Carrera ya está dada de baja',
  sinCampeonatos: 'No hay Campeonatos registrados',
  sinCarreras: 'No hay Carreras registradas para el Campeonato seleccionado',
} as const;

const OPCIONES: { op: OperacionCarrera; ruta: string; texto: string }[] = [
  { op: 'consulta', ruta: '/admin/carreras', texto: 'Carreras' },
  { op: 'alta', ruta: '/admin/carreras/nueva', texto: 'Nueva Carrera' },
  { op: 'modificacion', ruta: '/admin/carreras/modificar', texto: 'Modificación de Carrera' },
  { op: 'baja', ruta: '/admin/carreras/baja', texto: 'Baja de Carrera' },
];

/** 4.c / 5.b: la Fecha de Fin no puede ser anterior a la de Inicio. */
function fechasEnOrden(grupo: AbstractControl): ValidationErrors | null {
  const inicio = grupo.get('fechaInicio')?.value as string;
  const fin = grupo.get('fechaFin')?.value as string;
  return inicio && fin && fin < inicio ? { fechaFinAnterior: true } : null;
}

/**
 * UC2 - Gestionar las Carreras. Un solo componente para las cuatro opciones;
 * la opción viene de la ruta (data.operacion).
 */
@Component({
  selector: 'app-carreras',
  imports: [DatePipe, NgTemplateOutlet, ReactiveFormsModule, RouterLink],
  templateUrl: './carreras.html',
  styleUrl: './carreras.scss',
  host: {
    '(document:keydown.escape)': 'cerrarDialogo()',
  },
})
export class Carreras {
  private readonly api = inject(CarrerasService);

  readonly operacion = input<OperacionCarrera>('consulta');

  protected readonly mensajes = MENSAJES;
  protected readonly opciones = OPCIONES;

  // Desplegables
  protected readonly campeonatos = signal<Campeonato[] | null>(null); // null = cargando
  protected readonly localidades = signal<Localidad[]>([]);
  protected readonly errorCarga = signal(false);

  // Selección de Campeonato y Carrera (consulta, modificación y baja)
  protected readonly campeonatoId = signal<number | null>(null);
  protected readonly carrerasDelCampeonato = signal<Carrera[] | null>(null);
  protected readonly carreraId = signal<number | null>(null);
  protected readonly carrera = signal<Carrera | null>(null);

  // Resultado de las operaciones
  protected readonly error = signal<string | null>(null);
  protected readonly exito = signal<string | null>(null);
  protected readonly guardando = signal(false);
  protected readonly dialogo = signal<'confirmar-modificacion' | 'confirmar-baja' | null>(null);

  /** Casos en que el CU termina apenas se elige la carrera (5.d, baja 4.a y 4.b). */
  protected readonly bloqueo = computed(() => {
    const c = this.carrera();
    if (!c) {
      return null;
    }
    if (this.operacion() === 'modificacion' && c.tieneResultados) {
      return MENSAJES.conResultados;
    }
    if (this.operacion() === 'baja') {
      if (c.estado === 'INACTIVO') {
        return MENSAJES.yaDadaDeBaja;
      }
      if (c.tieneInscriptos || c.tieneResultados) {
        return MENSAJES.noPuedeBaja;
      }
    }
    return null;
  });

  protected readonly form = inject(NonNullableFormBuilder).group(
    {
      nombre: ['', [Validators.required, Validators.maxLength(100), Validators.pattern(/\S/)]],
      fechaInicio: ['', Validators.required],
      fechaFin: ['', Validators.required],
      campeonatoId: [null as number | null, Validators.required],
      localidadId: [null as number | null, Validators.required],
    },
    { validators: fechasEnOrden },
  );

  constructor() {
    forkJoin([this.api.campeonatos(), this.api.localidades()]).subscribe({
      next: ([campeonatos, localidades]) => {
        this.campeonatos.set(campeonatos);
        this.localidades.set(localidades);
      },
      error: () => this.errorCarga.set(true),
    });
  }

  // ---------- Selección ----------

  protected elegirCampeonato(valor: string): void {
    const id = valor ? Number(valor) : null;
    this.limpiarMensajes();
    this.campeonatoId.set(id);
    this.carreraId.set(null);
    this.carrera.set(null);
    this.carrerasDelCampeonato.set(null);
    if (id !== null) {
      this.cargarCarreras(id);
    }
  }

  protected elegirCarrera(valor: string): void {
    const id = valor ? Number(valor) : null;
    this.limpiarMensajes();
    this.carreraId.set(id);
    this.carrera.set(null);
    if (id === null) {
      return;
    }
    this.api.obtener(id).subscribe({
      next: (c) => {
        if (this.carreraId() !== id) {
          return; // eligieron otra mientras cargaba
        }
        this.carrera.set(c);
        if (this.operacion() === 'modificacion') {
          this.cargarEnFormulario(c);
        }
      },
      error: (e: HttpErrorResponse) => this.mostrarError(e),
    });
  }

  private cargarCarreras(campeonatoId: number): void {
    this.api.listar(campeonatoId).subscribe({
      next: (carreras) => {
        if (this.campeonatoId() === campeonatoId) {
          this.carrerasDelCampeonato.set(carreras);
        }
      },
      error: (e: HttpErrorResponse) => this.mostrarError(e),
    });
  }

  // ---------- Formulario (alta y modificación) ----------

  /** Muestra el error de un campo cuando ya lo tocaron (o intentaron guardar). */
  protected invalido(campo: 'nombre' | 'fechaInicio' | 'fechaFin' | 'campeonatoId' | 'localidadId'): boolean {
    const control = this.form.controls[campo];
    return control.invalid && control.touched;
  }

  protected fechaFinAnterior(): boolean {
    const fin = this.form.controls.fechaFin;
    return this.form.hasError('fechaFinAnterior') && fin.valid && fin.touched;
  }

  protected guardar(): void {
    this.limpiarMensajes();
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.operacion() === 'alta') {
      this.registrar();
    } else {
      this.enviarModificacion(false);
    }
  }

  protected descartarCambios(): void {
    const c = this.carrera();
    if (c) {
      this.limpiarMensajes();
      this.cargarEnFormulario(c);
    }
  }

  private registrar(): void {
    this.guardando.set(true);
    this.api.crear(this.datosDelFormulario()).subscribe({
      next: (c) => {
        this.guardando.set(false);
        this.exito.set(`La Carrera "${c.nombre}" se registró correctamente.`);
        this.form.reset();
      },
      error: (e: HttpErrorResponse) => this.mostrarError(e),
    });
  }

  private enviarModificacion(confirmado: boolean): void {
    const id = this.carreraId();
    if (id === null) {
      return;
    }
    this.guardando.set(true);
    this.api.modificar(id, this.datosDelFormulario(), confirmado).subscribe({
      next: (c) => {
        this.guardando.set(false);
        this.carrera.set(c);
        this.cargarEnFormulario(c);
        // Si cambió de campeonato, el desplegable pasa a mostrar el nuevo
        this.campeonatoId.set(c.campeonatoId);
        this.cargarCarreras(c.campeonatoId);
        this.exito.set('Los cambios se guardaron correctamente.');
      },
      error: (e: HttpErrorResponse) => {
        // 5.e: el back pide confirmación porque hay tripulaciones inscriptas
        if (e.status === 409 && e.error?.codigo === 'CONFIRMAR_MODIFICACION') {
          this.guardando.set(false);
          this.dialogo.set('confirmar-modificacion');
        } else {
          this.mostrarError(e);
        }
      },
    });
  }

  private cargarEnFormulario(c: Carrera): void {
    this.form.reset({
      nombre: c.nombre,
      fechaInicio: c.fechaInicio,
      fechaFin: c.fechaFin,
      campeonatoId: c.campeonatoId,
      localidadId: c.localidadId,
    });
  }

  private datosDelFormulario(): CarreraRequest {
    const v = this.form.getRawValue();
    return {
      nombre: v.nombre.trim(),
      fechaInicio: v.fechaInicio,
      fechaFin: v.fechaFin,
      campeonatoId: v.campeonatoId!,
      localidadId: v.localidadId!,
    };
  }

  // ---------- Baja ----------

  protected pedirBaja(): void {
    this.limpiarMensajes();
    this.dialogo.set('confirmar-baja');
  }

  // ---------- Diálogos de confirmación ----------

  protected confirmarDialogo(): void {
    const dialogo = this.dialogo();
    this.dialogo.set(null);
    if (dialogo === 'confirmar-modificacion') {
      this.enviarModificacion(true); // 5.e.2
    } else if (dialogo === 'confirmar-baja') {
      this.darDeBaja();
    }
  }

  /** 5.e.3: si cancela, vuelve al formulario con sus cambios. */
  protected cerrarDialogo(): void {
    this.dialogo.set(null);
  }

  private darDeBaja(): void {
    const id = this.carreraId();
    if (id === null) {
      return;
    }
    this.guardando.set(true);
    this.api.darDeBaja(id).subscribe({
      next: (c) => {
        this.guardando.set(false);
        this.carrera.set(c);
        this.cargarCarreras(c.campeonatoId);
        this.exito.set(`La Carrera "${c.nombre}" se dio de baja correctamente.`);
      },
      error: (e: HttpErrorResponse) => this.mostrarError(e),
    });
  }

  // ---------- Mensajes ----------

  private mostrarError(e: HttpErrorResponse): void {
    this.guardando.set(false);
    this.error.set(e.error?.error ?? 'No se pudo completar la operación. Intentá de nuevo en unos segundos.');
  }

  private limpiarMensajes(): void {
    this.error.set(null);
    this.exito.set(null);
  }

  protected estado(c: Carrera): string {
    return c.estado === 'ACTIVO' ? 'Activo' : 'Inactivo';
  }
}
