package com.rally.backend.dto.carrera;

import java.time.LocalDate;
import java.time.LocalDateTime;

import com.rally.backend.model.Carrera;
import com.rally.backend.model.EstadoCarrera;

/** Carrera completa para el panel de gestión. */
public record CarreraResponse(
        Long id,
        String nombre,
        Long campeonatoId,
        String campeonato,
        Long localidadId,
        String localidad,
        String provincia,
        LocalDate fechaInicio,
        LocalDate fechaFin,
        LocalDateTime fechaAlta,
        LocalDateTime fechaModificacion,
        LocalDateTime fechaBaja,
        EstadoCarrera estado,
        boolean tieneInscriptos,
        boolean tieneResultados) {

    public static CarreraResponse de(Carrera c, boolean tieneInscriptos, boolean tieneResultados) {
        return new CarreraResponse(
                c.getId(),
                c.getNombre(),
                c.getCampeonato().getId(),
                c.getCampeonato().getNombre(),
                c.getLocalidad().getId(),
                c.getLocalidad().getNombre(),
                c.getLocalidad().getProvincia(),
                c.getFechaInicio(),
                c.getFechaFin(),
                c.getFechaAlta(),
                c.getFechaModificacion(),
                c.getFechaBaja(),
                c.getEstado(),
                tieneInscriptos,
                tieneResultados);
    }
}
