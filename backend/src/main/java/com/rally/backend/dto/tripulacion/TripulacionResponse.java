package com.rally.backend.dto.tripulacion;

import com.rally.backend.dto.persona.*;

public record TripulacionResponse(Long id, PersonaResponse piloto, PersonaResponse navegante) {}