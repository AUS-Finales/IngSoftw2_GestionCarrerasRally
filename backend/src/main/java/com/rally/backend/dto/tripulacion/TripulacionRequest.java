package com.rally.backend.dto.tripulacion;

import com.rally.backend.dto.persona.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

public record TripulacionRequest(
    @NotNull @Valid PersonaRequest piloto,
    @NotNull @Valid PersonaRequest navegante
) {}