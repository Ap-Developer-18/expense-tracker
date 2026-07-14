import { apiClient } from "@/lib/api-client";
import {
  AccountManager,
  AccountManagerFormValues,
} from "@/types/account-manager";

export function createAccountManager(data: AccountManagerFormValues) {
  return apiClient
    .post<AccountManager>("/account-managers", data)
    .then((res) => res.data);
}

export function getAccountManagers() {
  return apiClient
    .get<AccountManager[]>("/account-managers")
    .then((res) => res.data);
}

export function getAccountManagerById(id: string) {
  return apiClient
    .get<AccountManager>(`/account-managers/${id}`)
    .then((res) => res.data);
}

export function updateAccountManager(
  id: string,
  data: Partial<AccountManagerFormValues> & { isActive?: boolean },
) {
  return apiClient
    .patch<AccountManager>(`/account-managers/${id}`, data)
    .then((res) => res.data);
}

export function deleteAccountManager(id: string) {
  return apiClient
    .delete<{ message: string }>(`/account-managers/${id}`)
    .then((res) => res.data);
}
