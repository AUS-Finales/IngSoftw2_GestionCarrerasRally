package com.rally.backend.controller;

import java.util.Comparator;
import java.util.List;

import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.rally.backend.dto.publico.CarreraPublicaResponse;
import com.rally.backend.dto.publico.InscriptoPublicoResponse;
import com.rally.backend.model.EstadoInscripcion;
import com.rally.backend.repository.CarreraRepository;
import com.rally.backend.repository.InscripcionRepository;

/** Endpoints del portal público: no requieren login (ver SecurityConfig). */
@RestController
@RequestMapping("/api/publico")
public class PublicoController {

    private final CarreraRepository carreraRepository;
    private final InscripcionRepository inscripcionRepository;

    public PublicoController(CarreraRepository carreraRepository, InscripcionRepository inscripcionRepository) {
        this.carreraRepository = carreraRepository;
        this.inscripcionRepository = inscripcionRepository;
    }

    /** Carreras que no fueron dadas de baja, de la más próxima a la más lejana. */
    @GetMapping("/carreras")
    @Transactional(readOnly = true)
    public List<CarreraPublicaResponse> carreras() {
        return carreraRepository.findAll().stream()
                .filter(c -> c.getFechaBaja() == null)
                .sorted(Comparator.comparing(c -> c.getFechaInicio()))
                .map(CarreraPublicaResponse::de)
                .toList();
    }

    /** Inscriptos confirmados de una carrera (sin datos personales), ordenados por número. */
    @GetMapping("/carreras/{carreraId}/inscriptos")
    @Transactional(readOnly = true)
    public List<InscriptoPublicoResponse> inscriptos(@PathVariable Long carreraId) {
        return inscripcionRepository.findByCarreraIdAndEstado(carreraId, EstadoInscripcion.INSCRIPTA).stream()
                .map(InscriptoPublicoResponse::de)
                .sorted(Comparator.comparing(InscriptoPublicoResponse::numeroCompetidor,
                        Comparator.nullsLast(Comparator.naturalOrder())))
                .toList();
    }
}
