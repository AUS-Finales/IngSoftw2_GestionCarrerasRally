import { Component, ElementRef, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { colorAvatar, iniciales } from '../../shared/avatar';
import { RallyIcon } from '../../shared/rally-icon';

/** Estructura del panel: barra arriba, botonera a la izquierda y cada sección en la hoja blanca. */
@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, RallyIcon],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.scss',
  host: {
    '(document:click)': 'cerrarMenuSiClickAfuera($event)',
    '(document:keydown.escape)': 'menuAbierto.set(false)',
  },
})
export class AdminLayout {
  private readonly authService = inject(AuthService);
  private readonly elemento = inject(ElementRef<HTMLElement>);

  protected readonly usuario = this.authService.usuario;
  protected readonly menuAbierto = signal(false);

  protected readonly nombre = computed(() => this.usuario()?.nombre ?? '');
  protected readonly iniciales = computed(() => iniciales(this.nombre()));
  protected readonly colorAvatar = computed(() => colorAvatar(this.nombre()));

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
