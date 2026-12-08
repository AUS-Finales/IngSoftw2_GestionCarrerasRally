package com.rally.backend.controller;

import java.util.Comparator;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.rally.backend.dto.campeonato.CampeonatoResponse;
import com.rally.backend.repository.CampeonatoRepository;

@RestController
@RequestMapping("/api/campeonatos")
public class CampeonatoController {

    private final CampeonatoRepository campeonatoRepository;

    public CampeonatoController(CampeonatoRepository campeonatoRepository) {
        this.campeonatoRepository = campeonatoRepository;
    }

    /** Campeonatos para los desplegables, del más nuevo al más viejo. */
    @GetMapping
    public List<CampeonatoResponse> listar() {
        return campeonatoRepository.findAll().stream()
                .sorted(Comparator.comparing(c -> -c.getAnio()))
                .map(CampeonatoResponse::de)
                .toList();
    }
}
