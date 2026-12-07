package com.rally.backend.repository;

import com.rally.backend.model.Tripulacion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TripulacionRepository extends JpaRepository<Tripulacion, Long> {
    Optional<Tripulacion> findByPilotoDniAndNaveganteDni(String dniPiloto, String dniNavegante);
}