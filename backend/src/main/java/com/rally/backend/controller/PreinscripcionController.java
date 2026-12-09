package com.rally.backend.controller;

import com.rally.backend.dto.preinscripcion.*;
import com.rally.backend.service.PreinscripcionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/preinscripciones")
public class PreinscripcionController {

    private final PreinscripcionService preinscripcionService;

    public PreinscripcionController(PreinscripcionService preinscripcionService) {
        this.preinscripcionService = preinscripcionService;
    }

    @GetMapping("/buscar")
    public ResponseEntity<PreinscripcionResponse> buscar(
            @RequestParam Long carreraId,
            @RequestParam String patente) {
        return ResponseEntity.ok(preinscripcionService.buscarPorCarreraYPatente(carreraId, patente));
    }

    @PostMapping
    public ResponseEntity<PreinscripcionResponse> crear(@Valid @RequestBody PreinscripcionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(preinscripcionService.crear(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PreinscripcionResponse> actualizar(@PathVariable Long id, @Valid @RequestBody PreinscripcionRequest request) {
        return ResponseEntity.ok(preinscripcionService.actualizar(id, request));
    }

    @GetMapping
    public ResponseEntity<List<PreinscripcionResponse>> listar(@RequestParam Long carreraId) {
        return ResponseEntity.ok(preinscripcionService.listarPorCarrera(carreraId));
    }
}