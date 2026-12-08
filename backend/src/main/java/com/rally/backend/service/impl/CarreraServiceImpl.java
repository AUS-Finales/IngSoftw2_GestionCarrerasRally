package com.rally.backend.service.impl;

import static com.rally.backend.exception.MensajesCarrera.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.rally.backend.dto.carrera.CarreraRequest;
import com.rally.backend.dto.carrera.CarreraResponse;
import com.rally.backend.exception.ApiException;
import com.rally.backend.model.Campeonato;
import com.rally.backend.model.Carrera;
import com.rally.backend.model.EstadoCarrera;
import com.rally.backend.model.EstadoInscripcion;
import com.rally.backend.model.Localidad;
import com.rally.backend.repository.CampeonatoRepository;
import com.rally.backend.repository.CarreraRepository;
import com.rally.backend.repository.InscripcionRepository;
import com.rally.backend.repository.LocalidadRepository;
import com.rally.backend.service.CarreraService;

@Service
public class CarreraServiceImpl implements CarreraService {

    private final CarreraRepository carreraRepository;
    private final CampeonatoRepository campeonatoRepository;
    private final LocalidadRepository localidadRepository;
    private final InscripcionRepository inscripcionRepository;

    public CarreraServiceImpl(CarreraRepository carreraRepository, CampeonatoRepository campeonatoRepository,
                              LocalidadRepository localidadRepository, InscripcionRepository inscripcionRepository) {
        this.carreraRepository = carreraRepository;
        this.campeonatoRepository = campeonatoRepository;
        this.localidadRepository = localidadRepository;
        this.inscripcionRepository = inscripcionRepository;
    }

    // ---------- Consulta ----------

    @Override
    @Transactional(readOnly = true)
    public List<CarreraResponse> listarPorCampeonato(Long campeonatoId) {
        return carreraRepository.findByCampeonatoIdOrderByFechaInicioAsc(campeonatoId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public CarreraResponse obtener(Long id) {
        return toResponse(buscar(id));
    }

    // ---------- Alta ----------

    @Override
    @Transactional
    public CarreraResponse crear(CarreraRequest request) {
        Campeonato campeonato = buscarCampeonato(request.campeonatoId());
        Localidad localidad = buscarLocalidad(request.localidadId());
        String nombre = request.nombre().trim();
        validarFechas(request);

        // 4.a
        if (carreraRepository.existsByCampeonatoIdAndNombreIgnoreCase(campeonato.getId(), nombre)) {
            throw ApiException.conflicto(NOMBRE_DUPLICADO);
        }

        Carrera carrera = Carrera.builder()
                .nombre(nombre)
                .fechaInicio(request.fechaInicio())
                .fechaFin(request.fechaFin())
                .campeonato(campeonato)
                .localidad(localidad)
                .estado(EstadoCarrera.ACTIVO) // paso 5: queda Activa; la Fecha de Alta la pone @CreationTimestamp
                .build();
        return toResponse(carreraRepository.save(carrera));
    }

    // ---------- Modificación ----------

    @Override
    @Transactional
    public CarreraResponse modificar(Long id, CarreraRequest request, boolean confirmado) {
        Carrera carrera = buscar(id);

        // 5.d: si ya tiene resultados no se puede tocar (Fin CU)
        if (tieneResultados(carrera)) {
            throw ApiException.conflicto(CON_RESULTADOS_NO_MODIFICA);
        }

        Campeonato campeonato = buscarCampeonato(request.campeonatoId());
        Localidad localidad = buscarLocalidad(request.localidadId());
        String nombre = request.nombre().trim();
        validarFechas(request);

        // 5.c
        if (carreraRepository.existsByCampeonatoIdAndNombreIgnoreCaseAndIdNot(campeonato.getId(), nombre, id)) {
            throw ApiException.conflicto(NOMBRE_DUPLICADO);
        }

        // 5.e: cambiar fechas o localidad con tripulaciones inscriptas requiere que el Organizador confirme
        boolean cambiaFechasOLocalidad = !request.fechaInicio().equals(carrera.getFechaInicio())
                || !request.fechaFin().equals(carrera.getFechaFin())
                || !Objects.equals(localidad.getId(), carrera.getLocalidad().getId());
        if (cambiaFechasOLocalidad && tieneInscriptos(carrera) && !confirmado) {
            throw new ApiException(HttpStatus.CONFLICT, ADVERTENCIA_INSCRIPTAS, CODIGO_CONFIRMAR_MODIFICACION);
        }

        carrera.setNombre(nombre);
        carrera.setFechaInicio(request.fechaInicio());
        carrera.setFechaFin(request.fechaFin());
        carrera.setCampeonato(campeonato);
        carrera.setLocalidad(localidad);
        // paso 6: la Fecha de Última modificación la pone @UpdateTimestamp
        return toResponse(carreraRepository.saveAndFlush(carrera));
    }

    // ---------- Baja ----------

    @Override
    @Transactional
    public CarreraResponse darDeBaja(Long id) {
        Carrera carrera = buscar(id);

        // 4.b
        if (carrera.getEstado() == EstadoCarrera.INACTIVO) {
            throw ApiException.conflicto(YA_DADA_DE_BAJA);
        }
        // 4.a
        if (tieneInscriptos(carrera) || tieneResultados(carrera)) {
            throw ApiException.conflicto(NO_PUEDE_DARSE_DE_BAJA);
        }

        // paso 7: baja lógica con Fecha y Hora de Baja y estado Inactivo
        carrera.setEstado(EstadoCarrera.INACTIVO);
        carrera.setFechaBaja(LocalDateTime.now());
        return toResponse(carreraRepository.saveAndFlush(carrera));
    }

    // ---------- Auxiliares ----------

    private Carrera buscar(Long id) {
        return carreraRepository.findById(id).orElseThrow(() -> ApiException.noEncontrado("Carrera"));
    }

    private Campeonato buscarCampeonato(Long id) {
        return campeonatoRepository.findById(id).orElseThrow(() -> ApiException.datoInvalido(CAMPEONATO_INVALIDO));
    }

    private Localidad buscarLocalidad(Long id) {
        return localidadRepository.findById(id).orElseThrow(() -> ApiException.datoInvalido(LOCALIDAD_INVALIDA));
    }

    /** 4.c / 5.b */
    private void validarFechas(CarreraRequest request) {
        if (request.fechaFin().isBefore(request.fechaInicio())) {
            throw ApiException.datoInvalido(FECHA_FIN_ANTERIOR);
        }
    }

    /** Tripulaciones inscriptas = inscripciones que no fueron anuladas. */
    private boolean tieneInscriptos(Carrera carrera) {
        return inscripcionRepository.existsByCarreraIdAndEstadoNot(carrera.getId(), EstadoInscripcion.ANULADA);
    }

    /**
     * Todavía no existe la carga de tiempos/resultados en el sistema, así que ninguna carrera
     * puede tener resultados. Cuando se agregue, este es el único lugar que hay que cambiar.
     */
    private boolean tieneResultados(Carrera carrera) {
        return false;
    }

    private CarreraResponse toResponse(Carrera carrera) {
        return CarreraResponse.de(carrera, tieneInscriptos(carrera), tieneResultados(carrera));
    }
}
