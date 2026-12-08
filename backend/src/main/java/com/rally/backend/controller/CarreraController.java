package com.rally.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.rally.backend.dto.carrera.CarreraRequest;
import com.rally.backend.dto.carrera.CarreraResponse;
import com.rally.backend.service.CarreraService;

import jakarta.validation.Valid;

/** UC2 - Gestionar las Carreras. Solo administradores (ver SecurityConfig). */
@RestController
@RequestMapping("/api/carreras")
public class CarreraController {

    private final CarreraService carreraService;

    public CarreraController(CarreraService carreraService) {
        this.carreraService = carreraService;
    }

    /** Carreras de un campeonato, para los desplegables. */
    @GetMapping
    public List<CarreraResponse> listar(@RequestParam Long campeonatoId) {
        return carreraService.listarPorCampeonato(campeonatoId);
    }

    /** Consulta de Carrera. */
    @GetMapping("/{id}")
    public CarreraResponse obtener(@PathVariable Long id) {
        return carreraService.obtener(id);
    }

    /** Alta de Carrera. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CarreraResponse crear(@Valid @RequestBody CarreraRequest request) {
        return carreraService.crear(request);
    }

    /**
     * Modificación de Carrera. Si hay tripulaciones inscriptas y cambian fechas o localidad,
     * responde 409 con codigo CONFIRMAR_MODIFICACION; el front pregunta y reenvía con confirmado=true.
     */
    @PutMapping("/{id}")
    public CarreraResponse modificar(@PathVariable Long id, @Valid @RequestBody CarreraRequest request,
                                     @RequestParam(defaultValue = "false") boolean confirmado) {
        return carreraService.modificar(id, request, confirmado);
    }

    /** Baja de Carrera (lógica: queda Inactiva con fecha de baja). */
    @PostMapping("/{id}/baja")
    public CarreraResponse darDeBaja(@PathVariable Long id) {
        return carreraService.darDeBaja(id);
    }
}
