package com.tcc.backend.modules.project;

import com.tcc.backend.common.dto.ApiResponse;
import com.tcc.backend.common.dto.PageResponse;
import com.tcc.backend.modules.project.dto.ProjectRequest;
import com.tcc.backend.modules.project.dto.ProjectResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/projects")
@RequiredArgsConstructor
@Tag(name = "Projetos", description = "CRUD de projetos de TCC")
public class ProjectController {

    private final ProjectService projectService;

    @GetMapping
    @Operation(summary = "Listar projetos do usuário")
    public ResponseEntity<ApiResponse<PageResponse<ProjectResponse>>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok(projectService.getProjects(page, size)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obter detalhes de um projeto")
    public ResponseEntity<ApiResponse<ProjectResponse>> get(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(projectService.getProject(id)));
    }

    @PostMapping
    @Operation(summary = "Criar novo projeto")
    public ResponseEntity<ApiResponse<ProjectResponse>> create(
            @Valid @RequestBody ProjectRequest request) {
        ProjectResponse response = projectService.createProject(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(response, "Projeto criado com sucesso"));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualizar projeto")
    public ResponseEntity<ApiResponse<ProjectResponse>> update(
            @PathVariable UUID id,
            @Valid @RequestBody ProjectRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(
                projectService.updateProject(id, request), "Projeto atualizado"));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Excluir projeto")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable UUID id) {
        projectService.deleteProject(id);
        return ResponseEntity.ok(ApiResponse.ok(null, "Projeto excluído"));
    }
}
