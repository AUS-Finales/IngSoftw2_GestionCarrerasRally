import { Component } from '@angular/core';

import { CarrerasInscriptos } from '../portal/carreras-inscriptos';

/** Sección del panel que muestra lo mismo que ve el público en el portal. */
@Component({
  selector: 'app-portal-publico',
  imports: [CarrerasInscriptos],
  template: `
    <div class="page-header">
      <div>
        <h1>Portal público</h1>
        <p class="muted">Lo que ve cualquier visitante: el calendario de carreras y los inscriptos.</p>
      </div>
    </div>

    <app-carreras-inscriptos />
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .page-header {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;

      h1 {
        margin-bottom: 4px;
        font-size: 28px;
        font-weight: 400;
        line-height: 36px;
      }

      .btn {
        text-decoration: none;
      }
    }
  `,
})
export class PortalPublico {}
