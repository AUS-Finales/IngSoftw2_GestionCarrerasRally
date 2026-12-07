package com.rally.backend.dto.vehiculo;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record VehiculoRequest(
    @NotBlank
    @Pattern(regexp = "([A-Z]{2}\\s?\\d{3}\\s?[A-Z]{2})|([A-Z]{3}\\s?\\d{3})",
             message = "Formato de patente inválido")
    String patente,
    @NotBlank String marca,
    @NotBlank String modelo
) {}