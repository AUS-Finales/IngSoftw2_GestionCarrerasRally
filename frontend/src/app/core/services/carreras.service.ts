import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { Campeonato, Carrera, CarreraRequest, Localidad } from '../models/carrera.model';

/** Llamadas al back del UC2 - Gestionar las Carreras. */
@Injectable({ providedIn: 'root' })
export class CarrerasService {
  private readonly http = inject(HttpClient);

  campeonatos(): Observable<Campeonato[]> {
    return this.http.get<Campeonato[]>('/api/campeonatos');
  }

  localidades(): Observable<Localidad[]> {
    return this.http.get<Localidad[]>('/api/localidades');
  }

  listar(campeonatoId: number): Observable<Carrera[]> {
    return this.http.get<Carrera[]>('/api/carreras', { params: { campeonatoId } });
  }

  obtener(id: number): Observable<Carrera> {
    return this.http.get<Carrera>(`/api/carreras/${id}`);
  }

  crear(datos: CarreraRequest): Observable<Carrera> {
    return this.http.post<Carrera>('/api/carreras', datos);
  }

  /** Con confirmado=true el Organizador ya aceptó la advertencia de tripulaciones inscriptas. */
  modificar(id: number, datos: CarreraRequest, confirmado = false): Observable<Carrera> {
    const params = new HttpParams().set('confirmado', confirmado);
    return this.http.put<Carrera>(`/api/carreras/${id}`, datos, { params });
  }

  darDeBaja(id: number): Observable<Carrera> {
    return this.http.post<Carrera>(`/api/carreras/${id}/baja`, null);
  }
}
