package com.rally.backend.service;

import java.util.List;

import com.rally.backend.dto.preinscripcion.PreinscripcionRequest;
import com.rally.backend.dto.preinscripcion.PreinscripcionResponse;

public interface PreinscripcionService {
    PreinscripcionResponse buscarPorCarreraYPatente(Long carreraId, String patente);
    PreinscripcionResponse crear(PreinscripcionRequest request);
    PreinscripcionResponse actualizar(Long id, PreinscripcionRequest request);
    List<PreinscripcionResponse> listarPorCarrera(Long carreraId);

}