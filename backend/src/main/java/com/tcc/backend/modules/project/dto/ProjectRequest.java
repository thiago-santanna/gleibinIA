package com.tcc.backend.modules.project.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ProjectRequest {
    @NotBlank(message = "Título é obrigatório")
    @Size(min = 5, message = "Título deve ter pelo menos 5 caracteres")
    private String title;

    @NotBlank(message = "Tema é obrigatório")
    private String theme;

    @NotBlank(message = "Orientador é obrigatório")
    private String advisor;

    @NotBlank(message = "Instituição é obrigatória")
    private String institution;

    private String description;
    private String status;
}
