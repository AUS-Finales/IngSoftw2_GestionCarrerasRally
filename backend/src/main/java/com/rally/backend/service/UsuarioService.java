package com.rally.backend.service;

import java.util.Optional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.rally.backend.dto.auth.LoginRequest;
import com.rally.backend.dto.auth.LoginResponse;
import com.rally.backend.dto.usuario.UsuarioResponse;
import com.rally.backend.exception.ApiException;
import com.rally.backend.model.Usuario;
import com.rally.backend.repository.UsuarioRepository;
import com.rally.backend.security.JwtUtil;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public UsuarioService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    /**
     * Login con email (administradores) o DNI (tripulaciones).
     * Si el usuario no existe, la contraseña no coincide o está dado de baja,
     * responde siempre lo mismo, para no revelar qué usuarios están registrados.
     */
    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {
        Usuario usuario = buscarPorEmailODni(request.usuario())
                .filter(Usuario::isActivo)
                .filter(u -> passwordEncoder.matches(request.password(), u.getPassword()))
                .orElseThrow(ApiException::credencialesInvalidas);

        String token = jwtUtil.generarToken(usuario.getId(), usuario.getRol());
        return new LoginResponse(token, UsuarioResponse.de(usuario));
    }

    @Transactional(readOnly = true)
    public UsuarioResponse perfil(Long usuarioId) {
        return usuarioRepository.findById(usuarioId)
                .map(UsuarioResponse::de)
                .orElseThrow(() -> ApiException.noEncontrado("Usuario"));
    }

    /** Si tiene "@" es un email; si son solo números, un DNI (se ignoran puntos y espacios). */
    private Optional<Usuario> buscarPorEmailODni(String valor) {
        String limpio = valor.trim();
        if (limpio.contains("@")) {
            return usuarioRepository.findByEmailIgnoreCase(limpio);
        }
        String dni = limpio.replaceAll("[.\\s]", "");
        if (dni.matches("\\d{7,8}")) {
            return usuarioRepository.findByDni(dni);
        }
        return Optional.empty();
    }
}
