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

export function deleteOfficeAdmin(id: string) {
  return apiClient.delete(`/office-admins/${id}`);
}
