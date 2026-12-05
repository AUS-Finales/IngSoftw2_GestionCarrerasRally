import { Component } from '@angular/core';

/**
 * Ícono de un auto de rally visto de costado, con alerón trasero.
 * Toma el color del texto (currentColor) y el tamaño del contenedor.
 */
@Component({
  selector: 'app-rally-icon',
  template: `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"
         stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <!-- alerón -->
      <path d="M1.8 9.2h3.6M3.6 9.2v3.4" />
      <!-- carrocería -->
      <path d="M3.2 16.4H2.6a.6.6 0 0 1-.6-.6v-2.6l2.6-.7L7.2 9.3a2 2 0 0 1 1.5-.8h5.1a2 2 0 0 1 1.4.6l3.1 3.2 2.5.6a1.4 1.4 0 0 1 1.1 1.4v1.5a.6.6 0 0 1-.6.6h-.4" />
      <path d="M7.9 16.4h8.2" />
      <!-- ventanillas -->
      <path d="M8.6 12.4 9.9 10.5h1.9v1.9ZM13.4 10.5h.5l1.8 1.9h-2.3Z" />
      <!-- ruedas -->
      <circle cx="5.6" cy="16.4" r="2.2" />
      <circle cx="18.4" cy="16.4" r="2.2" />
    </svg>
  `,
  styles: `
    :host {
      display: inline-grid;
      place-items: center;
    }
    svg {
      width: 100%;
      height: 100%;
    }
  `,
})
export class RallyIcon {}
