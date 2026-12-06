package com.rally.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "campeonatos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Campeonato {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false, length = 100)
    private String nombre;

    @NotNull
    @Column(nullable = false)
    private Integer anio;

    @OneToMany(mappedBy = "campeonato", cascade = CascadeType.ALL, orphanRemoval = false)
    @Builder.Default
    private List<Carrera> carreras = new ArrayList<>();
}