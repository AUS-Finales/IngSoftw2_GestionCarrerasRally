package com.rally.backend.service.impl;

import com.rally.backend.dto.inscripcion.*;
import com.rally.backend.dto.persona.PersonaResponse;
import com.rally.backend.dto.registrarFichaTecnica.RegistrarFichaTecnicaRequest;
import com.rally.backend.dto.registrarPago.RegistrarPagoRequest;
import com.rally.backend.dto.tripulacion.TripulacionResponse;
import com.rally.backend.dto.vehiculo.VehiculoResponse;
import com.rally.backend.exception.ApiException;
import com.rally.backend.model.*;
import com.rally.backend.repository.CarreraRepository;
import com.rally.backend.repository.InscripcionRepository;
import com.rally.backend.repository.PreinscripcionRepository;
import com.rally.backend.repository.UsuarioRepository;
import com.rally.backend.service.InscripcionService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class InscripcionServiceImpl implements InscripcionService {

    private final InscripcionRepository inscripcionRepository;
    private final PreinscripcionRepository preinscripcionRepository;
    private final CarreraRepository carreraRepository;
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    
    public InscripcionServiceImpl(
            InscripcionRepository inscripcionRepository,
            PreinscripcionRepository preinscripcionRepository,
            CarreraRepository carreraRepository,
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder) {
        this.inscripcionRepository = inscripcionRepository;
        this.preinscripcionRepository = preinscripcionRepository;
        this.carreraRepository = carreraRepository;
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // ---------------------------------------------------------------
    // Inscribir (flujo básico)
    // ---------------------------------------------------------------
    @Override
    @Transactional
    public InscripcionResponse inscribir(InscripcionRequest request) {
        Carrera carrera = carreraRepository.findById(request.carreraId())
            .orElseThrow(() -> ApiException.noEncontrado("Carrera"));

        if (carrera.getEstado() != EstadoCarrera.ACTIVO) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "La carrera no está activa");
        }

        Preinscripcion pre = preinscripcionRepository.findById(request.preinscripcionId())
            .orElseThrow(() -> ApiException.noEncontrado("Preinscripción"));

        if (!pre.getCarrera().getId().equals(carrera.getId())) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                "La preinscripción no pertenece a la carrera indicada");
        }

        if (inscripcionRepository.existsByCarreraIdAndNumeroCompetidor(
                carrera.getId(), request.numeroCompetidor())) {
            throw new ApiException(HttpStatus.CONFLICT,
                "El número de competidor " + request.numeroCompetidor()
                    + " ya está asignado en esta carrera");
        }

        if (inscripcionRepository.existsByCarreraIdAndTripulacionId(
                carrera.getId(), pre.getTripulacion().getId())) {
            throw new ApiException(HttpStatus.CONFLICT,
                "La tripulación ya está inscripta en esta carrera");
        }

        // Credenciales: login por DNI
        Credenciales cred = obtenerOCrearUsuario(pre.getTripulacion().getPiloto());

        // Estado inicial según lo que traiga el request
        boolean carnetOk = request.carnetQrGenerado() != null ? request.carnetQrGenerado() : true;
        EstadoInscripcion estado = request.estadoInicial() != null
                ? request.estadoInicial()
                : calcularEstado(request.fichaTecnicaPresentada(), request.importePago(), carnetOk);

        Inscripcion inscripcion = Inscripcion.builder()
            .carrera(carrera)
            .tripulacion(pre.getTripulacion())
            .vehiculo(pre.getVehiculo())
            .categoria(pre.getCategoria())
            .numeroCompetidor(request.numeroCompetidor())
            .importePago(request.importePago() != null ? request.importePago() : BigDecimal.ZERO)
            .estado(estado)
            .fichaTecnicaPresentada(request.fichaTecnicaPresentada())
            .carnetQrGenerado(carnetOk)
            .usuarioApp(cred.usuario())
            .build();

        Inscripcion guardada = inscripcionRepository.save(inscripcion);

        // La preinscripción es interna y se elimina al formalizar la inscripción
        preinscripcionRepository.delete(pre);

        return toResponse(guardada, cred.passwordPlano());
    }

    // ---------------------------------------------------------------
    // Consultas
    // ---------------------------------------------------------------
    @Override
    @Transactional(readOnly = true)
    public InscripcionResponse obtenerPorId(Long id) {
        return inscripcionRepository.findById(id)
            .map(i -> toResponse(i, null))
            .orElseThrow(() -> ApiException.noEncontrado("Inscripción"));
    }

    @Override
    @Transactional(readOnly = true)
    public List<InscripcionResponse> listar(Long carreraId, EstadoInscripcion estado) {
        if (carreraId != null && estado != null) {
            return inscripcionRepository.findByCarreraIdAndEstado(carreraId, estado)
                .stream().map(i -> toResponse(i, null)).toList();
        }
        if (carreraId != null) {
            return inscripcionRepository.findByCarreraId(carreraId)
                .stream().map(i -> toResponse(i, null)).toList();
        }
        return inscripcionRepository.findAll()
            .stream().map(i -> toResponse(i, null)).toList();
    }

    // ---------------------------------------------------------------
    // Registro de pago / ficha / regeneración de carnet
    // ---------------------------------------------------------------
    @Override
    @Transactional
    public InscripcionResponse registrarPago(Long id, RegistrarPagoRequest request) {
        Inscripcion i = buscarInscripcion(id);

        if (i.getEstado() == EstadoInscripcion.ANULADA) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "La inscripción está anulada");
        }

        i.setImportePago(request.importePago());
        i.setEstado(calcularEstado(
            i.getFichaTecnicaPresentada(),
            i.getImportePago(),
            i.getCarnetQrGenerado()
        ));

        return toResponse(inscripcionRepository.save(i), null);
    }

    @Override
    @Transactional
    public InscripcionResponse registrarFichaTecnica(Long id, RegistrarFichaTecnicaRequest request) {
        Inscripcion i = buscarInscripcion(id);

        if (i.getEstado() == EstadoInscripcion.ANULADA) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "La inscripción está anulada");
        }

        i.setFichaTecnicaPresentada(request.presentada());
        i.setEstado(calcularEstado(
            i.getFichaTecnicaPresentada(),
            i.getImportePago(),
            i.getCarnetQrGenerado()
        ));

        return toResponse(inscripcionRepository.save(i), null);
    }

    @Override
    @Transactional
    public InscripcionResponse regenerarCarnet(Long id) {
        Inscripcion i = buscarInscripcion(id);

        i.setCarnetQrGenerado(true);
        i.setEstado(calcularEstado(
            i.getFichaTecnicaPresentada(),
            i.getImportePago(),
            true
        ));

        return toResponse(inscripcionRepository.save(i), null);
    }

    // ---------------------------------------------------------------
    // Anulación
    // ---------------------------------------------------------------
    @Override
    @Transactional
    public InscripcionResponse anular(Long id) {
        Inscripcion i = buscarInscripcion(id);

        if (i.getEstado() == EstadoInscripcion.ANULADA) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "La inscripción ya está anulada");
        }

        i.setEstado(EstadoInscripcion.ANULADA);
        return toResponse(inscripcionRepository.save(i), null);
    }

    // ---------------------------------------------------------------
    // Helpers
    // ---------------------------------------------------------------
    private Inscripcion buscarInscripcion(Long id) {
        return inscripcionRepository.findById(id)
            .orElseThrow(() -> ApiException.noEncontrado("Inscripción"));
    }


    //PRECIO HARDCODEADO, PORQUE PRECIO ES UNA VARIABLE QUE SE DEFINE EN CASO DE USO: ABM CAMPEONATO
    private static final BigDecimal PRECIO_INSCRIPCION = new BigDecimal("300000");

    private EstadoInscripcion calcularEstado(boolean fichaPresentada,
                                             BigDecimal importePago,
                                             boolean qrGenerado) {
        if (!fichaPresentada) {
            return EstadoInscripcion.PENDIENTE_FICHA_TECNICA;
        }
        if (importePago == null || importePago.compareTo(PRECIO_INSCRIPCION) < 0) {
            return EstadoInscripcion.PENDIENTE_PAGO;
        }
        if (!qrGenerado) {
            return EstadoInscripcion.PENDIENTE_CARNET_QR;
        }
        return EstadoInscripcion.INSCRIPTA;
    }

    private Credenciales obtenerOCrearUsuario(Persona piloto) {
        Optional<Usuario> existente = usuarioRepository.findByDni(piloto.getDni());

        if (existente.isPresent()) {
            // El piloto ya tenía credenciales por haber corrido en otra carrera.
            // No se le muestra la contraseña de nuevo por seguridad.
            return new Credenciales(existente.get(), null);
        }

        String passwordPlano = UUID.randomUUID().toString().substring(0, 8);

        Usuario nuevo = new Usuario();
        nuevo.setDni(piloto.getDni());
        nuevo.setEmail(null);
        nuevo.setNombre(piloto.getNombre() + " " + piloto.getApellido());
        nuevo.setPassword(passwordEncoder.encode(passwordPlano));
        nuevo.setRol(Rol.USUARIO);
        nuevo.setActivo(true);
        usuarioRepository.save(nuevo);

        return new Credenciales(nuevo, passwordPlano);
    }

    private InscripcionResponse toResponse(Inscripcion i, String passwordPlano) {
        return new InscripcionResponse(
            i.getId(),
            i.getCarrera().getId(),
            i.getCategoria().getId(),
            toTripulacionResponse(i.getTripulacion()),
            toVehiculoResponse(i.getVehiculo()),
            i.getNumeroCompetidor(),
            i.getImportePago(),
            i.getEstado(),
            i.getFichaTecnicaPresentada(),
            i.getCarnetQrGenerado(),
            i.getFechaInscripcion(),
            i.getUsuarioApp().getDni(),
            passwordPlano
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

    private record Credenciales(Usuario usuario, String passwordPlano) {}
}