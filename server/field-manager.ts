import { apiClient } from "@/lib/api-client";
import { FieldManager, FieldManagerFormValues } from "@/types/field-manager";

export function createFieldManager(data: FieldManagerFormValues) {
  return apiClient
    .post<FieldManager>("/field-managers", data)
    .then((res) => res.data);
}

export function getFieldManagers() {
  return apiClient
    .get<FieldManager[]>("/field-managers")
    .then((res) => res.data);
}

export function getFieldManagerById(id: string) {
  return apiClient
    .get<FieldManager>(`/field-managers/${id}`)
    .then((res) => res.data);
}

export function updateFieldManager(
  id: string,
  data: Partial<FieldManagerFormValues> & { isActive?: boolean },
) {
  return apiClient
    .patch<FieldManager>(`/field-managers/${id}`, data)
    .then((res) => res.data);
}

export function deleteFieldManager(id: string) {
  return apiClient
    .delete<{ message: string }>(`/field-managers/${id}`)
    .then((res) => res.data);
}
