package com.rally.backend.controller;

import java.util.Comparator;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.rally.backend.dto.localidad.LocalidadResponse;
import com.rally.backend.repository.LocalidadRepository;

@RestController
@RequestMapping("/api/localidades")
public class LocalidadController {

    private final LocalidadRepository localidadRepository;

    public LocalidadController(LocalidadRepository localidadRepository) {
        this.localidadRepository = localidadRepository;
    }

    /** Localidades para los desplegables, ordenadas por nombre. */
    @GetMapping
    public List<LocalidadResponse> listar() {
        return localidadRepository.findAll().stream()
                .map(LocalidadResponse::de)
                .sorted(Comparator.comparing(LocalidadResponse::nombre))
                .toList();
    }
}
