package com.rally.backend.repository;

import com.rally.backend.model.Preinscripcion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PreinscripcionRepository extends JpaRepository<Preinscripcion, Long> {
    Optional<Preinscripcion> findByCarreraIdAndVehiculoPatente(Long carreraId, String patente);
    boolean existsByCarreraIdAndTripulacionId(Long carreraId, Long tripulacionId);
    boolean existsByCarreraIdAndVehiculoId(Long carreraId, Long vehiculoId);
    List<Preinscripcion> findByCarreraId(Long carreraId);
}