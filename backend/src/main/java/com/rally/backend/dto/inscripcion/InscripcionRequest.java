package com.rally.backend.dto.inscripcion;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public record InscripcionRequest(
    @NotNull Long carreraId,
    @NotNull Long preinscripcionId,
    @NotNull @Positive Integer numeroCompetidor,
    BigDecimal importePago,
    boolean fichaTecnicaPresentada
) {}