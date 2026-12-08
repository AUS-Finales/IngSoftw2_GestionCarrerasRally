package com.rally.backend.dto.publico;

import java.time.LocalDate;

import com.rally.backend.model.Carrera;
import com.rally.backend.model.EstadoCarrera;

/** Carrera tal como se muestra en el portal público. */
public record CarreraPublicaResponse(
        Long id,
        String nombre,
        LocalDate fechaInicio,
        LocalDate fechaFin,
        String campeonato,
        String localidad,
        String provincia,
        EstadoCarrera estado) {

    public static CarreraPublicaResponse de(Carrera c) {
        return new CarreraPublicaResponse(
                c.getId(),
                c.getNombre(),
                c.getFechaInicio(),
                c.getFechaFin(),
                c.getCampeonato().getNombre(),
                c.getLocalidad().getNombre(),
                c.getLocalidad().getProvincia(),
                c.getEstado());
    }
}
