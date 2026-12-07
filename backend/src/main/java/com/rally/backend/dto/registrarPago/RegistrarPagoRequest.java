package com.rally.backend.dto.registrarPago;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;

public record RegistrarPagoRequest(@NotNull @PositiveOrZero BigDecimal importePago) {}