package com.rally.backend.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.rally.backend.model.Rol;
import com.rally.backend.model.Usuario;
import com.rally.backend.repository.UsuarioRepository;

/**
 * Al arrancar, crea el usuario administrador si todavía no existe.
 * Si ya existía de antes pero sin DNI, se lo completa (el login web es por DNI).
 */
@Component
public class AdminInicial implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminInicial.class);

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final String email;
    private final String password;
    private final String nombre;
    private final String dni;

    public AdminInicial(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder,
                        @Value("${app.admin.email}") String email,
                        @Value("${app.admin.password}") String password,
                        @Value("${app.admin.nombre}") String nombre,
                        @Value("${app.admin.dni}") String dni) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.email = email.toLowerCase();
        this.password = password;
        this.nombre = nombre;
        this.dni = dni.trim();
    }

    @Override
    public void run(ApplicationArguments args) {
        var existente = usuarioRepository.findByEmailIgnoreCase(email);
        if (existente.isPresent()) {
            Usuario admin = existente.get();
            if (admin.getDni() == null && !usuarioRepository.existsByDni(dni)) {
                admin.setDni(dni);
                usuarioRepository.save(admin);
                log.info("DNI {} asignado al administrador {}", dni, email);
            }
            return;
        }

        Usuario admin = new Usuario();
        admin.setNombre(nombre);
        admin.setEmail(email);
        admin.setDni(dni);
        admin.setPassword(passwordEncoder.encode(password));
        admin.setRol(Rol.ADMIN);
        admin.setActivo(true);
        usuarioRepository.save(admin);

        log.info("Usuario administrador creado: {}", email);
    }
}
