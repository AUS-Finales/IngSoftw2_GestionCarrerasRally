package com.rally.backend.service.impl;

import com.rally.backend.dto.preinscripcion.PreinscripcionRequest;
import com.rally.backend.dto.preinscripcion.PreinscripcionResponse;
import com.rally.backend.service.PreinscripcionService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PreinscripcionServiceImpl implements PreinscripcionService {

    // TODO: inyectar PreinscripcionRepository, PersonaRepository, VehiculoRepository,
    //       CategoriaRepository, CarreraRepository, TripulacionRepository

    @Override
    public PreinscripcionResponse buscarPorCarreraYPatente(Long carreraId, String patente) {
        throw new UnsupportedOperationException("Pendiente de implementación - buscarPorCarreraYPatente");
    }

    @Override
    public PreinscripcionResponse crear(PreinscripcionRequest request) {
        throw new UnsupportedOperationException("Pendiente de implementación - crear");
    }

    @Override
    public List<PreinscripcionResponse> listarPorCarrera(Long carreraId) {
        throw new UnsupportedOperationException("Pendiente de implementación - listarPorCarrera");
    }
}