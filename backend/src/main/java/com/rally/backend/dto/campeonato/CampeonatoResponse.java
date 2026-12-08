package com.rally.backend.dto.campeonato;

import com.rally.backend.model.Campeonato;

public record CampeonatoResponse(Long id, String nombre, Integer anio) {

    public static CampeonatoResponse de(Campeonato c) {
        return new CampeonatoResponse(c.getId(), c.getNombre(), c.getAnio());
    }
}
