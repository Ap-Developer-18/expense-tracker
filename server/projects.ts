import { apiClient } from "@/lib/api-client";
import {
  GetProjectsParams,
  Project,
  ProjectFormValues,
  UpdateProjectPayload,
} from "@/types/project";
import { PaginatedResponse, Response } from "@/types/response";

export function createProject(data: ProjectFormValues): Response<Project> {
  return apiClient
    .post<Project>("/projects", {
      name: data.fullName,
      location: data.location,
    })
    .then((res) => res.data);
}

export function getProjects(params?: GetProjectsParams): Response<Project[]> {
  return apiClient
    .get<Project[]>("/projects", { params })
    .then((res) => res.data);
}

export function getProjectsPaginated(
  params?: GetProjectsParams,
): Response<PaginatedResponse<Project>> {
  return apiClient
    .get<PaginatedResponse<Project>>("/projects", { params })
    .then((res) => res.data);
}

export function getProjectById(id: string): Response<Project> {
  return apiClient.get<Project>(`/projects/${id}`).then((res) => res.data);
}

export function updateProject(
  id: string,
  data: UpdateProjectPayload,
): Response<Project> {
  return apiClient
    .patch<Project>(`/projects/${id}`, data)
    .then((res) => res.data);
}

export function deleteProject(id: string): Response<{ message: string }> {
  return apiClient
    .delete<{ message: string }>(`/projects/${id}`)
    .then((res) => res.data);
}
