package com.rally.backend.service;

import java.util.List;

import com.rally.backend.dto.carrera.CarreraRequest;
import com.rally.backend.dto.carrera.CarreraResponse;

/** UC2 - Gestionar las Carreras: alta, modificación, baja y consulta. */
public interface CarreraService {
    List<CarreraResponse> listarPorCampeonato(Long campeonatoId);
    CarreraResponse obtener(Long id);
    CarreraResponse crear(CarreraRequest request);
    CarreraResponse modificar(Long id, CarreraRequest request, boolean confirmado);
    CarreraResponse darDeBaja(Long id);
}
