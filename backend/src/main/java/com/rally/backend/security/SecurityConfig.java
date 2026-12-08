package com.rally.backend.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import jakarta.servlet.http.HttpServletResponse;

@Configuration
public class SecurityConfig {

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http, JwtUtil jwtUtil) throws Exception {
        // El filtro se crea acá (y no como @Bean) para que Spring Boot no lo registre
        // una segunda vez como filtro general del servidor.
        JwtAuthFilter jwtAuthFilter = new JwtAuthFilter(jwtUtil);

        http
            // Sin cookies de sesión: la identidad viaja en el token, así que no hace falta CSRF
            .csrf(csrf -> csrf.disable())
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .httpBasic(b -> b.disable())
            .formLogin(f -> f.disable())
            .exceptionHandling(ex -> ex
                .authenticationEntryPoint((req, res, e) ->
                        escribirError(res, HttpServletResponse.SC_UNAUTHORIZED, "Tenés que iniciar sesión"))
                .accessDeniedHandler((req, res, e) ->
                        escribirError(res, HttpServletResponse.SC_FORBIDDEN, "No tenés permiso para hacer esto")))
            .authorizeHttpRequests(auth -> auth
                // Login
                .requestMatchers(HttpMethod.POST, "/api/auth/login").permitAll()
                .requestMatchers("/error").permitAll()

                // Portal público: cualquiera puede consultar sin loguearse.
                // Las carreras para el público salen de /api/publico/carreras (sin datos internos).
                .requestMatchers(HttpMethod.GET,
                        "/api/publico/**",
                        "/api/categorias/**").permitAll()

                // La tripulación se preinscribe sola desde el portal;
                // buscar y listar preinscripciones es tarea del administrador
                .requestMatchers(HttpMethod.POST, "/api/preinscripciones").permitAll()
                .requestMatchers("/api/preinscripciones/**").hasRole("ADMIN")

                // Gestión: solo el administrador
                .requestMatchers("/api/inscripciones/**").hasRole("ADMIN")
                // UC2 - Gestionar las Carreras (y sus desplegables)
                .requestMatchers(
                        "/api/carreras/**",
                        "/api/campeonatos/**",
                        "/api/localidades/**",
                        "/api/categorias/**").hasRole("ADMIN")

                // Todo lo demás (por ejemplo /api/auth/me): cualquier usuario logueado
                .anyRequest().authenticated())
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    private static void escribirError(HttpServletResponse res, int status, String mensaje) throws java.io.IOException {
        res.setStatus(status);
        res.setContentType(MediaType.APPLICATION_JSON_VALUE);
        res.setCharacterEncoding("UTF-8");
        res.getWriter().write("{\"error\":\"" + mensaje + "\"}");
    }
}
