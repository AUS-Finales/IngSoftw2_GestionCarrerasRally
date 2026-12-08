package com.rally.backend.dto.inscripcion;

import com.rally.backend.dto.tripulacion.*;
import com.rally.backend.dto.vehiculo.*;
import com.rally.backend.model.EstadoInscripcion;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record InscripcionResponse(
    Long id,
    Long carreraId,
    Long categoriaId,
    TripulacionResponse tripulacion,
    VehiculoResponse vehiculo,
    Integer numeroCompetidor,
    BigDecimal importePago,
    EstadoInscripcion estado,
    Boolean fichaTecnicaPresentada,
    Boolean carnetQrGenerado,
    LocalDateTime fechaInscripcion,
    String usuarioApp,
    String passwordTemporal
) {}