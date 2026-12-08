export type TipoSanguineo = 'A' | 'B' | 'AB' | 'O';
export type FactorRH = 'POSITIVO' | 'NEGATIVO';
export type EstadoInscripcion =
  | 'INSCRIPTA'
  | 'PENDIENTE_FICHA_TECNICA'
  | 'PENDIENTE_PAGO'
  | 'PENDIENTE_CARNET_QR'
  | 'ANULADA';

export interface Categoria {
  id: number;
  nombre: string;
}

export interface Persona {
  id: number;
  dni: string;
  nombre: string;
  apellido: string;
  tipoSanguineo: TipoSanguineo;
  factorRH: FactorRH;
  telefono: string;
}

export interface Tripulacion {
  id: number;
  piloto: Persona;
  navegante: Persona;
}

export interface Vehiculo {
  id: number;
  patente: string;
  marca: string;
  modelo: string;
}

export interface Preinscripcion {
  id: number;
  carreraId: number;
  categoriaId: number;
  vehiculo: Vehiculo;
  tripulacion: Tripulacion;
  fechaPreinscripcion: string;
}

export interface Inscripcion {
  id: number;
  carreraId: number;
  categoriaId: number;
  tripulacion: Tripulacion;
  vehiculo: Vehiculo;
  numeroCompetidor: number;
  importePago: number;
  estado: EstadoInscripcion;
  fichaTecnicaPresentada: boolean;
  carnetQrGenerado: boolean;
  fechaInscripcion: string;
  /** DNI del piloto: es el usuario para entrar a la app. */
  usuarioApp: string;
  /** Solo viene al inscribir y si el usuario se creó recién; si no, null. */
  passwordTemporal: string | null;
}

export interface PersonaRequest {
  dni: string;
  nombre: string;
  apellido: string;
  tipoSanguineo: TipoSanguineo;
  factorRH: FactorRH;
  telefono: string;
}

export interface PreinscripcionRequest {
  carreraId: number;
  categoriaId: number;
  vehiculo: { patente: string; marca: string; modelo: string };
  tripulacion: { piloto: PersonaRequest; navegante: PersonaRequest };
}

export interface InscripcionRequest {
  carreraId: number;
  preinscripcionId: number;
  numeroCompetidor: number;
  importePago: number | null;
  fichaTecnicaPresentada: boolean;
}
