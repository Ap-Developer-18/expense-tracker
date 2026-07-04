export interface Project {
  id: string;
  name: string;
  location: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GetProjectsParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface ProjectFormValues {
  fullName: string;
  location: string;
}

export interface UpdateProjectPayload {
  name?: string;
  location?: string;
  isActive?: boolean;
}
