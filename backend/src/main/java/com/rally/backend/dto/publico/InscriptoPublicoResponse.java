package com.rally.backend.dto.publico;

import com.rally.backend.model.Inscripcion;
import com.rally.backend.model.Persona;

/**
 * Inscripto tal como se muestra en el portal público.
 * A propósito NO incluye DNI, teléfono, grupo sanguíneo ni datos del usuario de la app.
 */
public record InscriptoPublicoResponse(
        Integer numeroCompetidor,
        String categoria,
        String piloto,
        String navegante,
        String vehiculo) {

    public static InscriptoPublicoResponse de(Inscripcion i) {
        return new InscriptoPublicoResponse(
                i.getNumeroCompetidor(),
                i.getCategoria().getNombre(),
                nombreCompleto(i.getTripulacion().getPiloto()),
                nombreCompleto(i.getTripulacion().getNavegante()),
                i.getVehiculo().getMarca() + " " + i.getVehiculo().getModelo());
    }

    private static String nombreCompleto(Persona p) {
        return p == null ? null : p.getNombre() + " " + p.getApellido();
    }
}
