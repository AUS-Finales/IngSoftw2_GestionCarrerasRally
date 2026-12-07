package com.rally.backend.dto.preinscripcion;

import com.rally.backend.dto.tripulacion.*;
import com.rally.backend.dto.vehiculo.*;
import java.time.LocalDateTime;

public record PreinscripcionResponse(
    Long id,
    Long carreraId,
    Long categoriaId,
    VehiculoResponse vehiculo,
    TripulacionResponse tripulacion,
    LocalDateTime fechaPreinscripcion
) {}