package com.rally.backend.service;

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
     * Si el email no existe, la contraseña no coincide o el usuario está dado de baja,
     * responde siempre lo mismo, para no revelar qué emails están registrados.
     */
    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {
        Usuario usuario = usuarioRepository.findByEmailIgnoreCase(request.email().trim())
                .filter(Usuario::isActivo)
                .filter(u -> passwordEncoder.matches(request.password(), u.getPassword()))
                .orElseThrow(ApiException::credencialesInvalidas);

        String token = jwtUtil.generarToken(usuario.getEmail(), usuario.getRol());
        return new LoginResponse(token, UsuarioResponse.de(usuario));
    }

    @Transactional(readOnly = true)
    public UsuarioResponse perfil(String email) {
        return usuarioRepository.findByEmailIgnoreCase(email)
                .map(UsuarioResponse::de)
                .orElseThrow(() -> ApiException.noEncontrado("Usuario"));
    }
}
