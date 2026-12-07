package com.rally.backend.service.impl;

import com.rally.backend.dto.inscripcion.InscripcionRequest;
import com.rally.backend.dto.inscripcion.InscripcionResponse;
import com.rally.backend.dto.registrarFichaTecnica.RegistrarFichaTecnicaRequest;
import com.rally.backend.dto.registrarPago.RegistrarPagoRequest;
import com.rally.backend.model.EstadoInscripcion;
import com.rally.backend.service.InscripcionService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class InscripcionServiceImpl implements InscripcionService {

    // TODO: inyectar InscripcionRepository, PreinscripcionRepository, CarreraRepository,
    //       UsuarioRepository, PasswordEncoder

    @Override
    public InscripcionResponse inscribir(InscripcionRequest request) {
        // TODO: validar carrera, buscar preinscripción, verificar número único, crear usuario,
        //       determinar estado inicial, generar carnet QR, eliminar preinscripción
        throw new UnsupportedOperationException("Pendiente de implementación - inscribir");
    }

    @Override
    public InscripcionResponse obtenerPorId(Long id) {
        throw new UnsupportedOperationException("Pendiente de implementación - obtenerPorId");
    }

    @Override
    public List<InscripcionResponse> listar(Long carreraId, EstadoInscripcion estado) {
        throw new UnsupportedOperationException("Pendiente de implementación - listar");
    }

    @Override
    public InscripcionResponse registrarPago(Long id, RegistrarPagoRequest request) {
        throw new UnsupportedOperationException("Pendiente de implementación - registrarPago");
    }

    @Override
    public InscripcionResponse registrarFichaTecnica(Long id, RegistrarFichaTecnicaRequest request) {
        throw new UnsupportedOperationException("Pendiente de implementación - registrarFichaTecnica");
    }

    @Override
    public InscripcionResponse regenerarCarnet(Long id) {
        throw new UnsupportedOperationException("Pendiente de implementación - regenerarCarnet");
    }

    @Override
    public InscripcionResponse anular(Long id) {
        throw new UnsupportedOperationException("Pendiente de implementación - anular");
    }
}