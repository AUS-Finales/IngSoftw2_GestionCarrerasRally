package com.rally.backend.controller;

import com.rally.backend.dto.inscripcion.*;
import com.rally.backend.dto.registrarFichaTecnica.RegistrarFichaTecnicaRequest;
import com.rally.backend.dto.registrarPago.RegistrarPagoRequest;
import com.rally.backend.model.EstadoInscripcion;
import com.rally.backend.service.InscripcionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inscripciones")
public class InscripcionController {

    private final InscripcionService inscripcionService;

    public InscripcionController(InscripcionService inscripcionService) {
        this.inscripcionService = inscripcionService;
    }

    @PostMapping
    public ResponseEntity<InscripcionResponse> inscribir(@Valid @RequestBody InscripcionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(inscripcionService.inscribir(request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<InscripcionResponse> obtener(@PathVariable Long id) {
        return ResponseEntity.ok(inscripcionService.obtenerPorId(id));
    }

    @GetMapping
    public ResponseEntity<List<InscripcionResponse>> listar(
            @RequestParam(required = false) Long carreraId,
            @RequestParam(required = false) EstadoInscripcion estado) {
        return ResponseEntity.ok(inscripcionService.listar(carreraId, estado));
    }

    @PutMapping("/{id}/pago")
    public ResponseEntity<InscripcionResponse> registrarPago(
            @PathVariable Long id,
            @Valid @RequestBody RegistrarPagoRequest request) {
        return ResponseEntity.ok(inscripcionService.registrarPago(id, request));
    }

    @PutMapping("/{id}/ficha-tecnica")
    public ResponseEntity<InscripcionResponse> registrarFichaTecnica(
            @PathVariable Long id,
            @RequestBody RegistrarFichaTecnicaRequest request) {
        return ResponseEntity.ok(inscripcionService.registrarFichaTecnica(id, request));
    }

    @PostMapping("/{id}/regenerar-carnet")
    public ResponseEntity<InscripcionResponse> regenerarCarnet(@PathVariable Long id) {
        return ResponseEntity.ok(inscripcionService.regenerarCarnet(id));
    }

    @PostMapping("/{id}/anular")
    public ResponseEntity<InscripcionResponse> anular(@PathVariable Long id) {
        return ResponseEntity.ok(inscripcionService.anular(id));
    }
}