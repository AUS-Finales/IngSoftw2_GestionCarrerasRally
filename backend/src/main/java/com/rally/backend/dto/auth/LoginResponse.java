package com.rally.backend.dto.auth;

import com.rally.backend.dto.usuario.UsuarioResponse;

public record LoginResponse(String token, UsuarioResponse usuario) {
}
