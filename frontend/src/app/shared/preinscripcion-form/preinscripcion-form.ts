import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import {
  AbstractControl,
  FormGroup,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { NgTemplateOutlet } from '@angular/common';

import { Categoria, FactorRH, Preinscripcion, PreinscripcionRequest, TipoSanguineo } from '../../core/models/inscripcion.model';
import { CarreraPublica } from '../../core/models/portal.model';
import { InscripcionesService } from '../../core/services/inscripciones.service';
import { dniValido, limpiarDni, normalizarPatente, patenteValida } from '../inscripcion-utils';

const TEXTO = [Validators.required, Validators.pattern(/\S/)];

/** El piloto y el navegante tienen que ser personas distintas. */
function personasDistintas(grupo: AbstractControl): ValidationErrors | null {
  const piloto = limpiarDni(grupo.get('piloto.dni')?.value);
  const navegante = limpiarDni(grupo.get('navegante.dni')?.value);
  return piloto && navegante && piloto === navegante ? { mismaPersona: true } : null;
}

/**
 * Datos de la preinscripción: tripulación (DNI, nombre y apellido, tipo sanguíneo y RH,
 * teléfono de piloto y navegante) y vehículo (categoría, marca, modelo y patente).
 * Lo usan el portal público y la mesa de inscripción (UC1, extensión 3a).
 */
@Component({
  selector: 'app-preinscripcion-form',
  imports: [ReactiveFormsModule, NgTemplateOutlet],
  templateUrl: './preinscripcion-form.html',
  styleUrl: './preinscripcion-form.scss',
})
export class PreinscripcionForm implements OnInit {
  private readonly api = inject(InscripcionesService);
  private readonly fb = inject(NonNullableFormBuilder);

  /** Si viene, la carrera ya está elegida y no se muestra el desplegable. */
  readonly carreraFija = input<number | null>(null);
  readonly patenteInicial = input('');
  /** Si viene, el formulario funciona en modo edición (PUT en vez de POST). */
  readonly preinscripcionExistente = input<Preinscripcion | null>(null);
  readonly textoBoton = input('Enviar preinscripción');

  readonly registrada = output<Preinscripcion>();
  readonly cancelar = output<void>();
  /** Muestra el botón "Cancelar" si alguien escucha (cancelar). */
  readonly conCancelar = input(false);

  protected readonly carreras = signal<CarreraPublica[]>([]);
  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly enviando = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly tiposSanguineos: TipoSanguineo[] = ['A', 'B', 'AB', 'O'];
  protected readonly factores: { valor: FactorRH; texto: string }[] = [
    { valor: 'POSITIVO', texto: 'Positivo (+)' },
    { valor: 'NEGATIVO', texto: 'Negativo (−)' },
  ];

  protected readonly form = this.fb.group(
    {
      carreraId: [null as number | null, Validators.required],
      categoriaId: [null as number | null, Validators.required],
      vehiculo: this.fb.group({
        patente: ['', [Validators.required, patenteValida]],
        marca: ['', TEXTO],
        modelo: ['', TEXTO],
      }),
      piloto: this.persona(),
      navegante: this.persona(),
    },
    { validators: personasDistintas },
  );

  ngOnInit(): void {
    const carrera = this.carreraFija();
    const preExistente = this.preinscripcionExistente();

    if (preExistente) {
      // Modo edición: precargar todo y bloquear la carrera (no se puede cambiar)
      this.form.patchValue({
        carreraId: preExistente.carreraId,
        categoriaId: preExistente.categoriaId,
        vehiculo: {
          patente: preExistente.vehiculo.patente,
          marca: preExistente.vehiculo.marca,
          modelo: preExistente.vehiculo.modelo,
        },
        piloto: {
          dni: preExistente.tripulacion.piloto.dni,
          nombre: preExistente.tripulacion.piloto.nombre,
          apellido: preExistente.tripulacion.piloto.apellido,
          tipoSanguineo: preExistente.tripulacion.piloto.tipoSanguineo,
          factorRH: preExistente.tripulacion.piloto.factorRH,
          telefono: preExistente.tripulacion.piloto.telefono,
        },
        navegante: {
          dni: preExistente.tripulacion.navegante.dni,
          nombre: preExistente.tripulacion.navegante.nombre,
          apellido: preExistente.tripulacion.navegante.apellido,
          tipoSanguineo: preExistente.tripulacion.navegante.tipoSanguineo,
          factorRH: preExistente.tripulacion.navegante.factorRH,
          telefono: preExistente.tripulacion.navegante.telefono,
        },
      });
      this.form.controls.carreraId.disable();
    } else {
      // Modo creación (flujo existente)
      if (carrera !== null) {
        this.form.controls.carreraId.setValue(carrera);
      } else {
        this.api.carrerasHabilitadas().subscribe((c) => this.carreras.set(c));
      }
      if (this.patenteInicial()) {
        this.form.controls.vehiculo.controls.patente.setValue(normalizarPatente(this.patenteInicial()));
      }
    }

    this.api.categorias().subscribe((c) => this.categorias.set(c));
  }

  private persona() {
    return this.fb.group({
      dni: ['', [Validators.required, dniValido]],
      nombre: ['', TEXTO],
      apellido: ['', TEXTO],
      tipoSanguineo: [null as TipoSanguineo | null, Validators.required],
      factorRH: [null as FactorRH | null, Validators.required],
      telefono: ['', [Validators.required, Validators.pattern(/^[\d\s()+-]{6,30}$/)]],
    });
  }

  protected invalido(control: AbstractControl): boolean {
    return control.invalid && control.touched;
  }

  protected mismaPersona(): boolean {
    return this.form.hasError('mismaPersona') && this.form.get('navegante.dni')!.touched;
  }

  protected grupo(nombre: 'piloto' | 'navegante'): FormGroup {
    return this.form.controls[nombre];
  }

  /** La patente se escribe siempre en mayúsculas. */
  protected aMayusculas(evento: Event): void {
    const campo = evento.target as HTMLInputElement;
    const control = this.form.controls.vehiculo.controls.patente;
    control.setValue(campo.value.toUpperCase(), { emitEvent: false });
  }

  protected enviar(): void {
    this.error.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue(); // getRawValue incluye el carreraId aunque esté disabled
    const persona = (p: typeof v.piloto) => ({
      dni: limpiarDni(p.dni),
      nombre: p.nombre.trim(),
      apellido: p.apellido.trim(),
      tipoSanguineo: p.tipoSanguineo!,
      factorRH: p.factorRH!,
      telefono: p.telefono.trim(),
    });

    const request: PreinscripcionRequest = {
      carreraId: v.carreraId!,
      categoriaId: v.categoriaId!,
      vehiculo: {
        patente: normalizarPatente(v.vehiculo.patente),
        marca: v.vehiculo.marca.trim(),
        modelo: v.vehiculo.modelo.trim(),
      },
      tripulacion: { piloto: persona(v.piloto), navegante: persona(v.navegante) },
    };

    this.enviando.set(true);
    const preExistente = this.preinscripcionExistente();
    const llamada = preExistente
      ? this.api.actualizarPreinscripcion(preExistente.id, request)
      : this.api.crearPreinscripcion(request);

    llamada.subscribe({
      next: (pre) => {
        this.enviando.set(false);
        this.registrada.emit(pre);
      },
      error: (e: HttpErrorResponse) => {
        this.enviando.set(false);
        this.error.set(e.error?.error ?? 'No se pudo guardar la preinscripción. Intentá de nuevo.');
      },
    });
  }
}
