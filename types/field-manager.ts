import { apiClient } from "@/lib/api-client";
import { FieldManager, FieldManagerFormValues } from "@/server/field-manager";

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

export function deleteFieldManager(id: string) {
  return apiClient.delete(`/field-managers/${id}`);
}
