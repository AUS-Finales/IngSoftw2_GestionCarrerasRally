export type EstadoCarrera = 'ACTIVO' | 'INACTIVO';

/** Carrera tal como la devuelve el portal público. Las fechas vienen como 'yyyy-MM-dd'. */
export interface CarreraPublica {
  id: number;
  nombre: string;
  fechaInicio: string;
  fechaFin: string;
  campeonato: string;
  localidad: string;
  provincia: string;
  estado: EstadoCarrera;
}

/** Inscripto confirmado, sin datos personales. */
export interface InscriptoPublico {
  numeroCompetidor: number;
  categoria: string;
  piloto: string;
  navegante: string;
  vehiculo: string;
}
