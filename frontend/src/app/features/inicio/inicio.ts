import { DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Usuario } from '../../core/models/auth.model';
import { AuthService } from '../../core/services/auth.service';
import { colorAvatar, iniciales } from '../../shared/avatar';

/** Inicio del panel: perfil del administrador, datos de la cuenta y accesos rápidos. */
@Component({
  selector: 'app-inicio',
  imports: [DatePipe, RouterLink],
  templateUrl: './inicio.html',
  styleUrl: './inicio.scss',
})
export class Inicio {
  /** Arranca con lo guardado en la sesión y se actualiza con lo que diga el back. */
  protected readonly usuario = signal<Usuario | null>(inject(AuthService).usuario());

  protected readonly nombre = computed(() => this.usuario()?.nombre ?? '');
  protected readonly primerNombre = computed(() => this.nombre().split(' ')[0]);
  protected readonly iniciales = computed(() => iniciales(this.nombre()));
  protected readonly colorAvatar = computed(() => colorAvatar(this.nombre()));
  protected readonly rol = computed(() => (this.usuario()?.rol === 'ADMIN' ? 'Administrador' : 'Usuario'));

  constructor() {
    inject(HttpClient)
      .get<Usuario>('/api/auth/me')
      .subscribe((u) => this.usuario.set(u));
  }
}
