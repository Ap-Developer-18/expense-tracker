// server/assignments.ts
import { apiClient } from "@/lib/api-client";
import { ProjectAssignments } from "@/types/assignment";
import { Response } from "@/types/response";

export function getProjectAssignments(
  projectId: string,
): Response<ProjectAssignments> {
  return apiClient
    .get<ProjectAssignments>(`/projects/${projectId}/assignments`)
    .then((res) => res.data);
}

// Active field managers on a project — used by the "Transfer to Staff"
// picker so a field manager only sees teammates on the same project,
// not every field manager in the company.
export function getActiveFieldManagersForProject(
  projectId: string,
): Response<any[]> {
  return apiClient
    .get(`/projects/${projectId}/assignments/field-managers/active`)
    .then((res) => res.data);
}

export function assignFieldManager(
  projectId: string,
  fieldManagerId: string,
): Response<any> {
  return apiClient
    .post(`/projects/${projectId}/assignments/field-managers`, {
      fieldManagerId,
    })
    .then((res) => res.data);
}

export function unassignFieldManager(
  projectId: string,
  fieldManagerId: string,
): Response<any> {
  return apiClient
    .delete(
      `/projects/${projectId}/assignments/field-managers/${fieldManagerId}`,
    )
    .then((res) => res.data);
}

export function assignAccountManager(
  projectId: string,
  accountManagerId: string,
): Response<any> {
  return apiClient
    .post(`/projects/${projectId}/assignments/account-managers`, {
      accountManagerId,
    })
    .then((res) => res.data);
}

export function unassignAccountManager(
  projectId: string,
  accountManagerId: string,
): Response<any> {
  return apiClient
    .delete(
      `/projects/${projectId}/assignments/account-managers/${accountManagerId}`,
    )
    .then((res) => res.data);
}

export function getMyProjectsAsAccountManager(): Response<any[]> {
  return apiClient.get("/my-projects/account-manager").then((res) => res.data);
}

export function getMyProjectsAsFieldManager(): Response<any[]> {
  return apiClient.get("/my-projects/field-manager").then((res) => res.data);
}

export function setFieldManagerAssignmentStatus(
  projectId: string,
  fieldManagerId: string,
  isActive: boolean,
): Response<any> {
  return apiClient
    .patch(
      `/projects/${projectId}/assignments/field-managers/${fieldManagerId}`,
      {
        isActive,
      },
    )
    .then((res) => res.data);
}

export function setAccountManagerAssignmentStatus(
  projectId: string,
  accountManagerId: string,
  isActive: boolean,
): Response<any> {
  return apiClient
    .patch(
      `/projects/${projectId}/assignments/account-managers/${accountManagerId}`,
      { isActive },
    )
    .then((res) => res.data);
}

export function getFieldManagerProjects(
  fieldManagerId: string,
): Response<any[]> {
  return apiClient
    .get(`/field-managers/${fieldManagerId}/projects`)
    .then((res) => res.data);
}
