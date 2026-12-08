package com.rally.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "inscripciones",
    uniqueConstraints = {
        @UniqueConstraint(columnNames = {"carrera_id", "numero_competidor"}),
        @UniqueConstraint(columnNames = {"carrera_id", "vehiculo_id"}),
        @UniqueConstraint(columnNames = {"carrera_id", "tripulacion_id"})
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Inscripcion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "carrera_id", nullable = false)
    private Carrera carrera;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "tripulacion_id", nullable = false)
    private Tripulacion tripulacion;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "vehiculo_id", nullable = false)
    private Vehiculo vehiculo;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "categoria_id", nullable = false)
    private Categoria categoria;

    @NotNull
    @Column(nullable = false)
    private Integer numeroCompetidor;

    @NotNull
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal importePago;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private EstadoInscripcion estado;

    @Column(nullable = false)
    @Builder.Default
    private Boolean fichaTecnicaPresentada = false;

    @Column(nullable = false)
    @Builder.Default
    private Boolean carnetQrGenerado = false;

    /**
     * Usuario con el que la tripulación entra a la app (el del piloto, por DNI).
     * Es ManyToOne porque el mismo piloto reutiliza su usuario en cada carrera que corre.
     */
    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "usuario_app_id", nullable = false)
    private Usuario usuarioApp;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime fechaInscripcion;
}