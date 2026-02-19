package com.tcc.backend.modules.user.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateUserRequest {
    @Size(min = 2, message = "Nome deve ter pelo menos 2 caracteres")
    private String name;

    @Email(message = "E-mail inválido")
    private String email;

    private String institution;
    private String course;
}
