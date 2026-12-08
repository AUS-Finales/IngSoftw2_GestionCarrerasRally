package com.rally.backend.exception;

import java.util.Arrays;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import jakarta.servlet.http.HttpServletRequest;
import tools.jackson.core.JacksonException;

/** Convierte las excepciones en respuestas JSON con la forma {"error": "...", "codigo": "..."}. */
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ApiException.class)
    public ResponseEntity<Map<String, String>> manejarApiException(ApiException ex) {
        Map<String, String> cuerpo = new LinkedHashMap<>();
        cuerpo.put("error", ex.getMessage());
        if (ex.getCodigo() != null) {
            cuerpo.put("codigo", ex.getCodigo());
        }
        return ResponseEntity.status(ex.getStatus()).body(cuerpo);
    }

    /**
     * Error de validación (@NotNull, @NotBlank...). Si hay varios, devuelve el del primer campo
     * en el orden en que está declarado en el DTO, así el mensaje es siempre el mismo.
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> manejarValidacion(MethodArgumentNotValidException ex) {
        List<String> orden = ordenDeCampos(ex.getBindingResult().getTarget());
        String mensaje = ex.getBindingResult().getFieldErrors().stream()
                .min(Comparator.comparingInt(e -> {
                    int i = orden.indexOf(e.getField());
                    return i < 0 ? Integer.MAX_VALUE : i;
                }))
                .map(e -> e.getDefaultMessage())
                .orElse("Datos inválidos");
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", mensaje));
    }

    /**
     * JSON mal formado o un valor que no se puede convertir (por ejemplo, la fecha 2027-13-01).
     * En carreras se responde con el mensaje del UC2 para ese campo.
     */
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, String>> manejarJsonInvalido(HttpMessageNotReadableException ex,
                                                                   HttpServletRequest request) {
        String mensaje = "Datos inválidos";
        JacksonException jackson = buscarCausa(ex, JacksonException.class);
        if (request.getRequestURI().startsWith("/api/carreras") && jackson != null && !jackson.getPath().isEmpty()) {
            String campo = jackson.getPath().getLast().getPropertyName();
            if (campo != null && MensajesCarrera.porCampo(campo) != null) {
                mensaje = MensajesCarrera.porCampo(campo);
            }
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", mensaje));
    }

    private static <T extends Throwable> T buscarCausa(Throwable ex, Class<T> tipo) {
        for (Throwable t = ex; t != null; t = t.getCause()) {
            if (tipo.isInstance(t)) {
                return tipo.cast(t);
            }
        }
        return null;
    }

    private static List<String> ordenDeCampos(Object objeto) {
        if (objeto == null || !objeto.getClass().isRecord()) {
            return List.of();
        }
        return Arrays.stream(objeto.getClass().getRecordComponents()).map(c -> c.getName()).toList();
    }
}
