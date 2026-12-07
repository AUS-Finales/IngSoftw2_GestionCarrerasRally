package com.rally.backend.dto.persona;

import com.rally.backend.model.FactorRH;
import com.rally.backend.model.TipoSanguineo;

public record PersonaResponse(
    Long id,
    String dni,
    String nombre,
    String apellido,
    TipoSanguineo tipoSanguineo,
    FactorRH factorRH,
    String telefono
) {}