import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

import { LoginRequest, LoginResponse, Usuario } from '../models/auth.model';

const TOKEN_KEY = 'rally.token';
const USUARIO_KEY = 'rally.usuario';

/** Maneja la sesión: guarda el token, sabe quién está logueado y cierra sesión. */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly usuarioActual = signal<Usuario | null>(this.leerSesionGuardada());

  readonly usuario = this.usuarioActual.asReadonly();
  readonly estaLogueado = computed(() => this.usuarioActual() !== null);

  login(credenciales: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>('/api/auth/login', credenciales).pipe(
      tap(({ token, usuario }) => {
        localStorage.setItem(TOKEN_KEY, token);
        localStorage.setItem(USUARIO_KEY, JSON.stringify(usuario));
        this.usuarioActual.set(usuario);
      }),
    );
  }

  logout(): void {
    this.borrarSesion();
    this.router.navigate(['/login']);
  }

  /** El token, o null si no hay sesión o ya venció. */
  getToken(): string | null {
    const token = this.storage()?.getItem(TOKEN_KEY) ?? null;
    if (token && this.tokenVencido(token)) {
      this.borrarSesion();
      return null;
    }
    return token;
  }

  private leerSesionGuardada(): Usuario | null {
    if (!this.getToken()) {
      return null;
    }
    try {
      return JSON.parse(this.storage()?.getItem(USUARIO_KEY) ?? 'null') as Usuario | null;
    } catch {
      return null;
    }
  }

  private borrarSesion(): void {
    this.storage()?.removeItem(TOKEN_KEY);
    this.storage()?.removeItem(USUARIO_KEY);
    this.usuarioActual?.set(null);
  }

  /** Lee la fecha de vencimiento (exp) que viene dentro del token. */
  private tokenVencido(token: string): boolean {
    try {
      const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const { exp } = JSON.parse(atob(payload)) as { exp?: number };
      return typeof exp !== 'number' || exp * 1000 <= Date.now();
    } catch {
      return true;
    }
  }

  /** localStorage solo existe en el navegador. */
  private storage(): Storage | null {
    return typeof localStorage === 'undefined' ? null : localStorage;
  }
}
