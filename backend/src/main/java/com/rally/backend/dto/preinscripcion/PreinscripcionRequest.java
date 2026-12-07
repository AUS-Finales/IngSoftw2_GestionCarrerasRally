package com.rally.backend.dto.preinscripcion;

import com.rally.backend.dto.vehiculo.*;
import com.rally.backend.dto.tripulacion.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

public record PreinscripcionRequest(
    @NotNull Long carreraId,
    @NotNull Long categoriaId,
    @NotNull @Valid VehiculoRequest vehiculo,
    @NotNull @Valid TripulacionRequest tripulacion
) {}