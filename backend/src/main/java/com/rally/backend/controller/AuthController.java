package com.rally.backend.controller;

import java.security.Principal;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.rally.backend.dto.auth.LoginRequest;
import com.rally.backend.dto.auth.LoginResponse;
import com.rally.backend.dto.usuario.UsuarioResponse;
import com.rally.backend.service.UsuarioService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UsuarioService usuarioService;

    public AuthController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    /** Público: recibe email o DNI y contraseña, y devuelve el token. */
    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        return usuarioService.login(request);
    }

    /** Datos del usuario logueado. Principal.getName() es el id que viene en el token. */
    @GetMapping("/me")
    public UsuarioResponse me(Principal principal) {
        return usuarioService.perfil(Long.valueOf(principal.getName()));
    }
}
