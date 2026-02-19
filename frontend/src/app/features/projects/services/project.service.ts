import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { Project, CreateProjectDto, UpdateProjectDto } from '../models/project.model';
import { PaginatedResponse } from '../../../models/api-response.model';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private readonly api = inject(ApiService);

  readonly projects = signal<Project[]>([]);
  readonly currentProject = signal<Project | null>(null);
  readonly isLoading = signal(false);
  readonly totalProjects = signal(0);

  loadProjects(page = 0, size = 10, sort = 'updatedAt,desc'): Observable<PaginatedResponse<Project>> {
    this.isLoading.set(true);
    return this.api.get<PaginatedResponse<Project>>('/projects', { page, size, sort }).pipe(
      tap({
        next: (response) => {
          this.projects.set(response.data);
          this.totalProjects.set(response.total);
          this.isLoading.set(false);
        },
        error: () => this.isLoading.set(false),
      })
    );
  }

  getProject(id: string): Observable<Project> {
    this.isLoading.set(true);
    return this.api.get<Project>(`/projects/${id}`).pipe(
      tap({
        next: (project) => {
          this.currentProject.set(project);
          this.isLoading.set(false);
        },
        error: () => this.isLoading.set(false),
      })
    );
  }

  createProject(data: CreateProjectDto): Observable<Project> {
    return this.api.post<Project>('/projects', data);
  }

  updateProject(id: string, data: UpdateProjectDto): Observable<Project> {
    return this.api.put<Project>(`/projects/${id}`, data).pipe(
      tap((project) => this.currentProject.set(project))
    );
  }

  deleteProject(id: string): Observable<void> {
    return this.api.delete<void>(`/projects/${id}`).pipe(
      tap(() => {
        this.projects.update((projects) => projects.filter((p) => p.id !== id));
        this.totalProjects.update((total) => total - 1);
      })
    );
  }

  exportProject(id: string, format: 'pdf' | 'docx'): Observable<Blob> {
    return this.api.get<Blob>(`/projects/${id}/export/${format}`);
  }
}
