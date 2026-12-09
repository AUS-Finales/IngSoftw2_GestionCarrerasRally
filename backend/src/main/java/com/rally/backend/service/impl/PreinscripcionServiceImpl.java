package com.rally.backend.service.impl;

import com.rally.backend.dto.persona.PersonaRequest;
import com.rally.backend.dto.persona.PersonaResponse;
import com.rally.backend.dto.preinscripcion.PreinscripcionRequest;
import com.rally.backend.dto.preinscripcion.PreinscripcionResponse;
import com.rally.backend.dto.tripulacion.TripulacionResponse;
import com.rally.backend.dto.vehiculo.VehiculoRequest;
import com.rally.backend.dto.vehiculo.VehiculoResponse;
import com.rally.backend.exception.ApiException;
import com.rally.backend.model.*;
import com.rally.backend.repository.*;
import com.rally.backend.service.PreinscripcionService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PreinscripcionServiceImpl implements PreinscripcionService {

    private final PreinscripcionRepository preinscripcionRepository;
    private final CarreraRepository carreraRepository;
    private final CategoriaRepository categoriaRepository;
    private final PersonaRepository personaRepository;
    private final VehiculoRepository vehiculoRepository;
    private final TripulacionRepository tripulacionRepository;

    public PreinscripcionServiceImpl(
            PreinscripcionRepository preinscripcionRepository,
            CarreraRepository carreraRepository,
            CategoriaRepository categoriaRepository,
            PersonaRepository personaRepository,
            VehiculoRepository vehiculoRepository,
            TripulacionRepository tripulacionRepository) {
        this.preinscripcionRepository = preinscripcionRepository;
        this.carreraRepository = carreraRepository;
        this.categoriaRepository = categoriaRepository;
        this.personaRepository = personaRepository;
        this.vehiculoRepository = vehiculoRepository;
        this.tripulacionRepository = tripulacionRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public PreinscripcionResponse buscarPorCarreraYPatente(Long carreraId, String patente) {
        String patenteNormalizada = normalizarPatente(patente);
        return preinscripcionRepository
            .findByCarreraIdAndVehiculoPatente(carreraId, patenteNormalizada)
            .map(this::toResponse)
            .orElseThrow(() -> ApiException.noEncontrado(
                "Preinscripción para la patente " + patenteNormalizada));
    }

    @Override
    @Transactional
    public PreinscripcionResponse crear(PreinscripcionRequest request) {
        Carrera carrera = carreraRepository.findById(request.carreraId())
            .orElseThrow(() -> ApiException.noEncontrado("Carrera"));

        if (carrera.getEstado() != EstadoCarrera.ACTIVO) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "La carrera no está activa");
        }

        Categoria categoria = categoriaRepository.findById(request.categoriaId())
            .orElseThrow(() -> ApiException.noEncontrado("Categoría"));

        Persona piloto = upsertPersona(request.tripulacion().piloto());
        Persona navegante = upsertPersona(request.tripulacion().navegante());
        Vehiculo vehiculo = upsertVehiculo(request.vehiculo());
        Tripulacion tripulacion = upsertTripulacion(piloto, navegante);

        if (preinscripcionRepository.existsByCarreraIdAndTripulacionId(
                carrera.getId(), tripulacion.getId())) {
            throw new ApiException(HttpStatus.CONFLICT,
                "La tripulación ya está preinscripta en esta carrera");
        }
        if (preinscripcionRepository.existsByCarreraIdAndVehiculoId(
                carrera.getId(), vehiculo.getId())) {
            throw new ApiException(HttpStatus.CONFLICT,
                "El vehículo ya está preinscripto en esta carrera");
        }

        Preinscripcion preinscripcion = Preinscripcion.builder()
            .carrera(carrera)
            .categoria(categoria)
            .tripulacion(tripulacion)
            .vehiculo(vehiculo)
            .build();

        return toResponse(preinscripcionRepository.save(preinscripcion));
    }

    @Override
    @Transactional
    public PreinscripcionResponse actualizar(Long id, PreinscripcionRequest request) {
        Preinscripcion pre = preinscripcionRepository.findById(id)
            .orElseThrow(() -> ApiException.noEncontrado("Preinscripción"));

        Categoria categoria = categoriaRepository.findById(request.categoriaId())
            .orElseThrow(() -> ApiException.noEncontrado("Categoría"));

        Persona piloto = upsertPersona(request.tripulacion().piloto());
        Persona navegante = upsertPersona(request.tripulacion().navegante());
        Vehiculo vehiculo = upsertVehiculo(request.vehiculo());
        Tripulacion tripulacion = upsertTripulacion(piloto, navegante);

        Long carreraId = pre.getCarrera().getId();

        // Solo validar conflicto si la tripulación/vehículo cambió respecto del actual
        if (!pre.getTripulacion().getId().equals(tripulacion.getId())
            && preinscripcionRepository.existsByCarreraIdAndTripulacionId(carreraId, tripulacion.getId())) {
            throw new ApiException(HttpStatus.CONFLICT,
                "La tripulación ya está preinscripta en esta carrera");
        }
        if (!pre.getVehiculo().getId().equals(vehiculo.getId())
            && preinscripcionRepository.existsByCarreraIdAndVehiculoId(carreraId, vehiculo.getId())) {
            throw new ApiException(HttpStatus.CONFLICT,
                "El vehículo ya está preinscripto en esta carrera");
        }

        pre.setCategoria(categoria);
        pre.setTripulacion(tripulacion);
        pre.setVehiculo(vehiculo);

        return toResponse(preinscripcionRepository.save(pre));
    }

    @Override
    @Transactional(readOnly = true)
    public List<PreinscripcionResponse> listarPorCarrera(Long carreraId) {
        return preinscripcionRepository.findByCarreraId(carreraId)
            .stream().map(this::toResponse).toList();
    }

    // ---------- helpers ----------

    private String normalizarPatente(String patente) {
        return patente.toUpperCase().replaceAll("\\s", "");
    }

    private Persona upsertPersona(PersonaRequest req) {
        return personaRepository.findByDni(req.dni()).orElseGet(() ->
            personaRepository.save(
                Persona.builder()
                    .dni(req.dni())
                    .nombre(req.nombre())
                    .apellido(req.apellido())
                    .tipoSanguineo(req.tipoSanguineo())
                    .factorRH(req.factorRH())
                    .telefono(req.telefono())
                    .build()
            )
        );
    }

    private Vehiculo upsertVehiculo(VehiculoRequest req) {
        String patente = normalizarPatente(req.patente());
        return vehiculoRepository.findByPatente(patente).orElseGet(() ->
            vehiculoRepository.save(
                Vehiculo.builder()
                    .patente(patente)
                    .marca(req.marca())
                    .modelo(req.modelo())
                    .build()
            )
        );
    }

    private Tripulacion upsertTripulacion(Persona piloto, Persona navegante) {
        return tripulacionRepository
            .findByPilotoDniAndNaveganteDni(piloto.getDni(), navegante.getDni())
            .orElseGet(() -> tripulacionRepository.save(
                Tripulacion.builder()
                    .piloto(piloto)
                    .navegante(navegante)
                    .build()
            ));
    }

    private PreinscripcionResponse toResponse(Preinscripcion p) {
        return new PreinscripcionResponse(
            p.getId(),
            p.getCarrera().getId(),
            p.getCategoria().getId(),
            toVehiculoResponse(p.getVehiculo()),
            toTripulacionResponse(p.getTripulacion()),
            p.getFechaPreinscripcion()
        );
    }

    private VehiculoResponse toVehiculoResponse(Vehiculo v) {
        return new VehiculoResponse(v.getId(), v.getPatente(), v.getMarca(), v.getModelo());
    }

    private TripulacionResponse toTripulacionResponse(Tripulacion t) {
        return new TripulacionResponse(
            t.getId(),
            toPersonaResponse(t.getPiloto()),
            toPersonaResponse(t.getNavegante())
        );
    }

    private PersonaResponse toPersonaResponse(Persona p) {
        return new PersonaResponse(
            p.getId(), p.getDni(), p.getNombre(), p.getApellido(),
            p.getTipoSanguineo(), p.getFactorRH(), p.getTelefono()
        );
    }
}