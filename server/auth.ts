import { apiClient } from "@/lib/api-client";
import {
  LoginPayload,
  LoginResponse,
  RegisterPayload,
  RegisterResponse,
} from "@/types/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";

export async function login(data: LoginPayload): Promise<LoginResponse> {
  const response = await apiClient.post<LoginResponse>("/auth/login", data);
  await AsyncStorage.setItem("accessToken", response.data.accessToken);
  return response.data;
}

export async function register(
  data: RegisterPayload,
): Promise<RegisterResponse> {
  const response = await apiClient.post<RegisterResponse>(
    "/auth/register",
    data,
  );
  return response.data;
}

export async function checkSuperAdminExists(): Promise<{ exists: boolean }> {
  const response = await apiClient.get<{ exists: boolean }>("/auth/exists");
  return response.data;
}
