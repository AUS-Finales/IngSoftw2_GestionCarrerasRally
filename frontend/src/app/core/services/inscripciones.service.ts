import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import {
  Categoria,
  EstadoInscripcion,
  Inscripcion,
  InscripcionRequest,
  Preinscripcion,
  PreinscripcionRequest,
} from '../models/inscripcion.model';
import { CarreraPublica } from '../models/portal.model';

/** Llamadas al back del UC1 - Inscripción de una tripulación a una competencia. */
@Injectable({ providedIn: 'root' })
export class InscripcionesService {
  private readonly http = inject(HttpClient);

  categorias(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>('/api/categorias');
  }

  /** Todas las carreras publicadas (no dadas de baja). */
  carreras(): Observable<CarreraPublica[]> {
    return this.http.get<CarreraPublica[]>('/api/publico/carreras');
  }

  /** Carreras habilitadas para inscripción (activas). */
  carrerasHabilitadas(): Observable<CarreraPublica[]> {
    return this.carreras().pipe(map((carreras) => carreras.filter((c) => c.estado === 'ACTIVO')));
  }

  // ---------- Preinscripción ----------

  buscarPreinscripcion(carreraId: number, patente: string): Observable<Preinscripcion> {
    return this.http.get<Preinscripcion>('/api/preinscripciones/buscar', { params: { carreraId, patente } });
  }

  crearPreinscripcion(datos: PreinscripcionRequest): Observable<Preinscripcion> {
    return this.http.post<Preinscripcion>('/api/preinscripciones', datos);
  }

  actualizarPreinscripcion(id: number, datos: PreinscripcionRequest): Observable<Preinscripcion> {
    return this.http.put<Preinscripcion>(`/api/preinscripciones/${id}`, datos);
  }

  // ---------- Inscripción ----------

  inscribir(datos: InscripcionRequest): Observable<Inscripcion> {
    return this.http.post<Inscripcion>('/api/inscripciones', datos);
  }

  listar(carreraId: number, estado?: EstadoInscripcion | null): Observable<Inscripcion[]> {
    const params: Record<string, string | number> = { carreraId };
    if (estado) {
      params['estado'] = estado;
    }
    return this.http.get<Inscripcion[]>('/api/inscripciones', { params });
  }

  obtener(id: number): Observable<Inscripcion> {
    return this.http.get<Inscripcion>(`/api/inscripciones/${id}`);
  }

  registrarPago(id: number, importePago: number): Observable<Inscripcion> {
    return this.http.put<Inscripcion>(`/api/inscripciones/${id}/pago`, { importePago });
  }

  registrarFichaTecnica(id: number, presentada: boolean): Observable<Inscripcion> {
    return this.http.put<Inscripcion>(`/api/inscripciones/${id}/ficha-tecnica`, { presentada });
  }

  regenerarCarnet(id: number): Observable<Inscripcion> {
    return this.http.post<Inscripcion>(`/api/inscripciones/${id}/regenerar-carnet`, null);
  }

  anular(id: number): Observable<Inscripcion> {
    return this.http.post<Inscripcion>(`/api/inscripciones/${id}/anular`, null);
  }
}
