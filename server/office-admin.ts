import { apiClient } from "@/lib/api-client";
import { OfficeAdmin, OfficeAdminFormValues } from "@/types/office-admin";

export function createOfficeAdmin(data: OfficeAdminFormValues) {
  return apiClient
    .post<OfficeAdmin>("/office-admins", data)
    .then((res) => res.data);
}

export function getOfficeAdmins() {
  return apiClient.get<OfficeAdmin[]>("/office-admins").then((res) => res.data);
}

export function getOfficeAdminById(id: string) {
  return apiClient
    .get<OfficeAdmin>(`/office-admins/${id}`)
    .then((res) => res.data);
}

export function updateOfficeAdmin(
  id: string,
  data: Partial<OfficeAdminFormValues> & { isActive?: boolean },
) {
  return apiClient
    .patch<OfficeAdmin>(`/office-admins/${id}`, data)
    .then((res) => res.data);
}

export function deleteOfficeAdmin(id: string) {
  return apiClient
    .delete<{ message: string }>(`/office-admins/${id}`)
    .then((res) => res.data);
}
