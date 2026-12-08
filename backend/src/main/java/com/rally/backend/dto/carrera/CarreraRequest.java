package com.rally.backend.dto.carrera;

import static com.rally.backend.exception.MensajesCarrera.*;

import java.time.LocalDate;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Datos de una carrera para el alta y la modificación (UC2). Todos son obligatorios. */
public record CarreraRequest(
        @NotNull(message = CAMPEONATO_INVALIDO) Long campeonatoId,
        @NotBlank(message = NOMBRE_INVALIDO) @Size(max = 100, message = NOMBRE_INVALIDO) String nombre,
        @NotNull(message = LOCALIDAD_INVALIDA) Long localidadId,
        @NotNull(message = FECHA_INICIO_INVALIDA) LocalDate fechaInicio,
        @NotNull(message = FECHA_FIN_INVALIDA) LocalDate fechaFin) {
}
