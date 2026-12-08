package com.rally.backend.dto.localidad;

import com.rally.backend.model.Localidad;

public record LocalidadResponse(Long id, String nombre, String provincia) {

    public static LocalidadResponse de(Localidad l) {
        return new LocalidadResponse(l.getId(), l.getNombre(), l.getProvincia());
    }
}
