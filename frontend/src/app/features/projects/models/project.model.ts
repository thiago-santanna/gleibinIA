export interface Project {
  id: string;
  title: string;
  theme: string;
  advisor: string;
  institution: string;
  status: 'draft' | 'in_progress' | 'completed';
  description?: string;
  sections?: ProjectSection[];
  createdAt: string;
  updatedAt: string;
}

export interface ProjectSection {
  id: string;
  title: string;
  order: number;
  content: string;
}

export interface CreateProjectDto {
  title: string;
  theme: string;
  advisor: string;
  institution: string;
  description?: string;
}

export interface UpdateProjectDto extends Partial<CreateProjectDto> {
  status?: 'draft' | 'in_progress' | 'completed';
}
