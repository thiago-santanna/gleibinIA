package com.tcc.backend.modules.export;

import com.tcc.backend.common.exception.ResourceNotFoundException;
import com.tcc.backend.modules.project.Project;
import com.tcc.backend.modules.project.ProjectRepository;
import com.tcc.backend.modules.user.User;
import com.tcc.backend.security.SecurityUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/projects/{projectId}/export")
@RequiredArgsConstructor
@Tag(name = "Exportação", description = "Exportar projetos em PDF ou DOCX")
public class ExportController {

    private final PdfExportService pdfExportService;
    private final DocxExportService docxExportService;
    private final ProjectRepository projectRepository;
    private final SecurityUtils securityUtils;

    @GetMapping("/pdf")
    @Operation(summary = "Exportar projeto como PDF")
    public ResponseEntity<byte[]> exportPdf(@PathVariable UUID projectId) {
        Project project = getProject(projectId);
        byte[] pdf = pdfExportService.export(project);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + project.getTitle() + ".pdf\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }

    @GetMapping("/docx")
    @Operation(summary = "Exportar projeto como DOCX")
    public ResponseEntity<byte[]> exportDocx(@PathVariable UUID projectId) {
        Project project = getProject(projectId);
        byte[] docx = docxExportService.export(project);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + project.getTitle() + ".docx\"")
                .contentType(MediaType.parseMediaType(
                        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"))
                .body(docx);
    }

    private Project getProject(UUID projectId) {
        User user = securityUtils.getCurrentUser();
        return projectRepository.findByIdAndUserId(projectId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Projeto", "id", projectId));
    }
}
