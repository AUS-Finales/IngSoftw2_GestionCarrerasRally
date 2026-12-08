import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { RallyIcon } from '../../shared/rally-icon';
import { CarrerasInscriptos } from './carreras-inscriptos';

/** Portal público: calendario de carreras e inscriptos. El login es solo para administrar. */
@Component({
  selector: 'app-portal',
  imports: [RouterLink, RallyIcon, CarrerasInscriptos],
  templateUrl: './portal.html',
  styleUrl: './portal.scss',
})
export class Portal {}
