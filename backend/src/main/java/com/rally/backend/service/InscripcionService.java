package com.rally.backend.service;

import com.rally.backend.dto.inscripcion.*;
import com.rally.backend.dto.registrarFichaTecnica.RegistrarFichaTecnicaRequest;
import com.rally.backend.dto.registrarPago.RegistrarPagoRequest;
import com.rally.backend.model.EstadoInscripcion;

import java.util.List;

public interface InscripcionService {
    InscripcionResponse inscribir(InscripcionRequest request);
    InscripcionResponse obtenerPorId(Long id);
    List<InscripcionResponse> listar(Long carreraId, EstadoInscripcion estado);
    InscripcionResponse registrarPago(Long id, RegistrarPagoRequest request);
    InscripcionResponse registrarFichaTecnica(Long id, RegistrarFichaTecnicaRequest request);
    InscripcionResponse regenerarCarnet(Long id);
    InscripcionResponse anular(Long id);
}