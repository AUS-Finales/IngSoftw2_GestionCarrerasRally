package com.rally.backend.exception;

/**
 * Mensajes del caso de uso UC2 - Gestionar las Carreras.
 * Están copiados textualmente del documento: no cambiarlos sin cambiar el caso de uso.
 */
public final class MensajesCarrera {

    private MensajesCarrera() {
    }

    // 4.b / 5.a: "El campo <campo> es obligatorio o contiene un valor incorrecto"
    public static final String CAMPEONATO_INVALIDO = "El campo Campeonato es obligatorio o contiene un valor incorrecto";
    public static final String NOMBRE_INVALIDO = "El campo Nombre es obligatorio o contiene un valor incorrecto";
    public static final String LOCALIDAD_INVALIDA = "El campo Localidad es obligatorio o contiene un valor incorrecto";
    public static final String FECHA_INICIO_INVALIDA = "El campo Fecha de Inicio es obligatorio o contiene un valor incorrecto";
    public static final String FECHA_FIN_INVALIDA = "El campo Fecha de Fin es obligatorio o contiene un valor incorrecto";

    // 4.a / 5.c
    public static final String NOMBRE_DUPLICADO =
            "Ya existe una Carrera con el Nombre ingresado en el Campeonato seleccionado";
    // 4.c / 5.b
    public static final String FECHA_FIN_ANTERIOR = "La Fecha de Fin no puede ser anterior a la Fecha de Inicio";
    // 5.d
    public static final String CON_RESULTADOS_NO_MODIFICA =
            "La Carrera ya tiene resultados registrados y no puede modificarse";
    // 5.e
    public static final String ADVERTENCIA_INSCRIPTAS =
            "La Carrera tiene Tripulaciones inscriptas. ¿Desea continuar con la modificación?";
    // Baja 4.a
    public static final String NO_PUEDE_DARSE_DE_BAJA =
            "La Carrera tiene Tripulaciones inscriptas o resultados registrados y no puede darse de baja";
    // Baja 4.b
    public static final String YA_DADA_DE_BAJA = "La Carrera ya está dada de baja";

    /** Mensaje "El campo <campo> es obligatorio..." según el nombre del campo en el JSON, o null si no es de carreras. */
    public static String porCampo(String campo) {
        return switch (campo) {
            case "campeonatoId" -> CAMPEONATO_INVALIDO;
            case "nombre" -> NOMBRE_INVALIDO;
            case "localidadId" -> LOCALIDAD_INVALIDA;
            case "fechaInicio" -> FECHA_INICIO_INVALIDA;
            case "fechaFin" -> FECHA_FIN_INVALIDA;
            default -> null;
        };
    }

    /** Código que acompaña a la advertencia 5.e: el front pide confirmación y reenvía. */
    public static final String CODIGO_CONFIRMAR_MODIFICACION = "CONFIRMAR_MODIFICACION";
}
