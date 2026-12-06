package com.rally.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.*;

@Entity
@Table(name = "vehiculos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Vehiculo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Pattern(
        regexp = "([A-Z]{2}\\s?\\d{3}\\s?[A-Z]{2})|([A-Z]{3}\\s?\\d{3})",
        message = "Formato de patente inválido"
    )
    @Column(nullable = false, length = 10)
    private String patente;

    @NotBlank
    @Column(nullable = false, length = 50)
    private String marca;

    @NotBlank
    @Column(nullable = false, length = 50)
    private String modelo;
}