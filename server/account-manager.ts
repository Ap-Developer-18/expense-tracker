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

export function deleteAccountManager(id: string) {
  return apiClient.delete(`/account-managers/${id}`);
}
