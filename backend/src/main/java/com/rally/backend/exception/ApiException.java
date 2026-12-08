package com.rally.backend.exception;

import org.springframework.http.HttpStatus;

/**
 * Error de negocio que se devuelve al front con un código HTTP y un mensaje.
 * Opcionalmente lleva un "codigo" para que el front distinga casos especiales
 * (por ejemplo, una advertencia que el usuario puede confirmar).
 */
public class ApiException extends RuntimeException {

    private final HttpStatus status;
    private final String codigo;

    public ApiException(HttpStatus status, String mensaje) {
        this(status, mensaje, null);
    }

    public ApiException(HttpStatus status, String mensaje, String codigo) {
        super(mensaje);
        this.status = status;
        this.codigo = codigo;
    }

    public HttpStatus getStatus() {
        return status;
    }

    public String getCodigo() {
        return codigo;
    }

    public static ApiException credencialesInvalidas() {
        return new ApiException(HttpStatus.UNAUTHORIZED, "Usuario o contraseña incorrectos");
    }

    public static ApiException noEncontrado(String que) {
        return new ApiException(HttpStatus.NOT_FOUND, que + " no encontrado");
    }

    public static ApiException datoInvalido(String mensaje) {
        return new ApiException(HttpStatus.BAD_REQUEST, mensaje);
    }

    public static ApiException conflicto(String mensaje) {
        return new ApiException(HttpStatus.CONFLICT, mensaje);
    }
}
