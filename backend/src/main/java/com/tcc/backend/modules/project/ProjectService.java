package com.tcc.backend.modules.project;

import com.tcc.backend.common.dto.PageResponse;
import com.tcc.backend.common.exception.ResourceNotFoundException;
import com.tcc.backend.modules.project.dto.ProjectRequest;
import com.tcc.backend.modules.project.dto.ProjectResponse;
import com.tcc.backend.modules.user.User;
import com.tcc.backend.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final SecurityUtils securityUtils;

    public PageResponse<ProjectResponse> getProjects(int page, int size) {
        User user = securityUtils.getCurrentUser();
        Page<Project> projects = projectRepository.findByUserIdOrderByUpdatedAtDesc(
                user.getId(), PageRequest.of(page, size));

        return PageResponse.<ProjectResponse>builder()
                .content(projects.getContent().stream().map(this::toResponse).toList())
                .page(projects.getNumber())
                .size(projects.getSize())
                .totalElements(projects.getTotalElements())
                .totalPages(projects.getTotalPages())
                .last(projects.isLast())
                .build();
    }

    public ProjectResponse getProject(UUID id) {
        User user = securityUtils.getCurrentUser();
        Project project = projectRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Projeto", "id", id));
        return toResponse(project);
    }

    @Transactional
    public ProjectResponse createProject(ProjectRequest request) {
        User user = securityUtils.getCurrentUser();

        Project project = Project.builder()
                .user(user)
                .title(request.getTitle())
                .theme(request.getTheme())
                .advisor(request.getAdvisor())
                .institution(request.getInstitution())
                .description(request.getDescription())
                .build();

        // Add default TCC sections
        List<String> defaultSections = List.of(
                "Introdução", "Referencial Teórico", "Metodologia",
                "Resultados e Discussão", "Conclusão", "Referências");

        for (int i = 0; i < defaultSections.size(); i++) {
            project.addSection(ProjectSection.builder()
                    .title(defaultSections.get(i))
                    .sectionOrder(i + 1)
                    .build());
        }

        return toResponse(projectRepository.save(project));
    }

    @Transactional
    public ProjectResponse updateProject(UUID id, ProjectRequest request) {
        User user = securityUtils.getCurrentUser();
        Project project = projectRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Projeto", "id", id));

        project.setTitle(request.getTitle());
        project.setTheme(request.getTheme());
        project.setAdvisor(request.getAdvisor());
        project.setInstitution(request.getInstitution());
        project.setDescription(request.getDescription());
        if (request.getStatus() != null) {
            project.setStatus(request.getStatus());
        }

        return toResponse(projectRepository.save(project));
    }

    @Transactional
    public void deleteProject(UUID id) {
        User user = securityUtils.getCurrentUser();
        Project project = projectRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Projeto", "id", id));
        projectRepository.delete(project);
    }

    private ProjectResponse toResponse(Project project) {
        return ProjectResponse.builder()
                .id(project.getId())
                .title(project.getTitle())
                .theme(project.getTheme())
                .advisor(project.getAdvisor())
                .institution(project.getInstitution())
                .description(project.getDescription())
                .status(project.getStatus())
                .sections(project.getSections().stream()
                        .map(s -> ProjectResponse.SectionResponse.builder()
                                .id(s.getId())
                                .title(s.getTitle())
                                .content(s.getContent())
                                .order(s.getSectionOrder())
                                .build())
                        .toList())
                .createdAt(project.getCreatedAt())
                .updatedAt(project.getUpdatedAt())
                .build();
    }
}
