package com.rally.backend.dto.auth;

import jakarta.validation.constraints.NotBlank;

/**
 * Credenciales de login. "usuario" es el email (administradores)
 * o el DNI (tripulaciones, desde la app móvil).
 */
public record LoginRequest(
        @NotBlank(message = "Ingresá tu email o DNI") String usuario,
        @NotBlank(message = "Ingresá tu contraseña") String password) {
}
