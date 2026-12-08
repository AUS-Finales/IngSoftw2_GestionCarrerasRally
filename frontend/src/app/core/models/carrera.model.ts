import { EstadoCarrera } from './portal.model';

export interface Campeonato {
  id: number;
  nombre: string;
  anio: number;
}

export interface Localidad {
  id: number;
  nombre: string;
  provincia: string;
}

/** Carrera completa, como la devuelve /api/carreras (solo administradores). */
export interface Carrera {
  id: number;
  nombre: string;
  campeonatoId: number;
  campeonato: string;
  localidadId: number;
  localidad: string;
  provincia: string;
  fechaInicio: string;
  fechaFin: string;
  fechaAlta: string;
  fechaModificacion: string | null;
  fechaBaja: string | null;
  estado: EstadoCarrera;
  tieneInscriptos: boolean;
  tieneResultados: boolean;
}

export interface CarreraRequest {
  campeonatoId: number;
  nombre: string;
  localidadId: number;
  fechaInicio: string;
  fechaFin: string;
}
