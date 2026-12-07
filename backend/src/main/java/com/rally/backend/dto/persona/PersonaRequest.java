package com.rally.backend.dto.persona;

import com.rally.backend.model.FactorRH;
import com.rally.backend.model.TipoSanguineo;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public record PersonaRequest(
    @NotBlank @Pattern(regexp = "\\d{7,8}", message = "El DNI debe tener 7 u 8 dígitos") String dni,
    @NotBlank String nombre,
    @NotBlank String apellido,
    @NotNull TipoSanguineo tipoSanguineo,
    @NotNull FactorRH factorRH,
    @NotBlank String telefono
) {}