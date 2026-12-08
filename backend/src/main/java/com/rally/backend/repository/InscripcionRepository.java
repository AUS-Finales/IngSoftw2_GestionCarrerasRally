package com.rally.backend.repository;

import com.rally.backend.model.EstadoInscripcion;
import com.rally.backend.model.Inscripcion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface InscripcionRepository extends JpaRepository<Inscripcion, Long> {
    List<Inscripcion> findByCarreraId(Long carreraId);
    boolean existsByCarreraIdAndEstadoNot(Long carreraId, EstadoInscripcion estado);
    List<Inscripcion> findByCarreraIdAndEstado(Long carreraId, EstadoInscripcion estado);
    boolean existsByCarreraIdAndNumeroCompetidor(Long carreraId, Integer numeroCompetidor);
    boolean existsByCarreraIdAndTripulacionId(Long carreraId, Long tripulacionId);
    boolean existsByCarreraIdAndVehiculoId(Long carreraId, Long vehiculoId);
    Optional<Inscripcion> findByCarreraIdAndTripulacionId(Long carreraId, Long tripulacionId);
}