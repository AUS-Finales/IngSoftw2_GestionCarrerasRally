import { DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, ElementRef, computed, inject, signal } from '@angular/core';

import { Usuario } from '../../core/models/auth.model';
import { AuthService } from '../../core/services/auth.service';
import { RallyIcon } from '../../shared/rally-icon';

/** Colores de fondo/texto para el avatar; se elige uno fijo según el nombre. */
const COLORES_AVATAR = [
  { fondo: '#e4e4fc', texto: '#1e1e5a' },
  { fondo: '#d3e3fd', texto: '#041e49' },
  { fondo: '#c4eed0', texto: '#072711' },
  { fondo: '#ffdad6', texto: '#410002' },
  { fondo: '#f9e2b0', texto: '#3e2d00' },
  { fondo: '#f3dbff', texto: '#2b0052' },
];

@Component({
  selector: 'app-inicio',
  imports: [DatePipe, RallyIcon],
  templateUrl: './inicio.html',
  styleUrl: './inicio.scss',
  host: {
    '(document:click)': 'cerrarMenuSiClickAfuera($event)',
    '(document:keydown.escape)': 'menuAbierto.set(false)',
  },
})
export class Inicio {
  private readonly authService = inject(AuthService);
  private readonly elemento = inject(ElementRef<HTMLElement>);

  /** Arranca con lo guardado en la sesión y se actualiza con lo que diga el back. */
  protected readonly usuario = signal<Usuario | null>(this.authService.usuario());
  protected readonly menuAbierto = signal(false);

  protected readonly nombre = computed(() => this.usuario()?.nombre ?? '');
  protected readonly primerNombre = computed(() => this.nombre().split(' ')[0]);
  protected readonly iniciales = computed(() =>
    this.nombre()
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join(''),
  );
  protected readonly colorAvatar = computed(() => {
    const suma = [...this.nombre()].reduce((acc, c) => acc + c.charCodeAt(0), 0);
    return COLORES_AVATAR[suma % COLORES_AVATAR.length];
  });
  protected readonly rol = computed(() => (this.usuario()?.rol === 'ADMIN' ? 'Administrador' : 'Usuario'));

  constructor() {
    inject(HttpClient)
      .get<Usuario>('/api/auth/me')
      .subscribe((u) => this.usuario.set(u));
  }

  protected salir(): void {
    this.authService.logout();
  }

  protected cerrarMenuSiClickAfuera(evento: MouseEvent): void {
    const cuenta = this.elemento.nativeElement.querySelector('.account');
    if (this.menuAbierto() && cuenta && !cuenta.contains(evento.target as Node)) {
      this.menuAbierto.set(false);
    }
  }
}
