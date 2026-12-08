export type Rol = 'ADMIN' | 'USUARIO';

export interface Usuario {
  id: number;
  nombre: string;
  email: string | null;
  dni: string | null;
  rol: Rol;
  activo: boolean;
  creadoEn: string;
}

export interface LoginRequest {
  /** DNI (en la web) o email (también lo acepta el back). */
  usuario: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  usuario: Usuario;
}
