package com.rally.backend.dto.inscripcion;

import com.rally.backend.model.EstadoInscripcion;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public record InscripcionRequest(
    @NotNull Long carreraId,
    @NotNull Long preinscripcionId,
    @NotNull @Positive Integer numeroCompetidor,
    BigDecimal importePago,
    boolean fichaTecnicaPresentada,
    EstadoInscripcion estadoInicial,
    Boolean carnetQrGenerado
) {}