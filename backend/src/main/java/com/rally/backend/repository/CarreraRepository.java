package com.rally.backend.repository;

import com.rally.backend.model.Carrera;
import com.rally.backend.model.EstadoCarrera;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CarreraRepository extends JpaRepository<Carrera, Long> {
    List<Carrera> findByCampeonatoId(Long campeonatoId);
    List<Carrera> findByCampeonatoIdOrderByFechaInicioAsc(Long campeonatoId);
    List<Carrera> findByEstado(EstadoCarrera estado);
    boolean existsByCampeonatoIdAndNombre(Long campeonatoId, String nombre);
    boolean existsByCampeonatoIdAndNombreIgnoreCase(Long campeonatoId, String nombre);
    boolean existsByCampeonatoIdAndNombreIgnoreCaseAndIdNot(Long campeonatoId, String nombre, Long id);
}
