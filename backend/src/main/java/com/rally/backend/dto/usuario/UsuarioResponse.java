package com.rally.backend.dto.usuario;

import java.time.Instant;

import com.rally.backend.model.Rol;
import com.rally.backend.model.Usuario;

/** Lo que el back devuelve de un usuario. Nunca incluye la contraseña. */
public record UsuarioResponse(Long id, String nombre, String email, Rol rol, boolean activo, Instant creadoEn) {

    public static UsuarioResponse de(Usuario u) {
        return new UsuarioResponse(u.getId(), u.getNombre(), u.getEmail(), u.getRol(), u.isActivo(), u.getCreadoEn());
    }
}
