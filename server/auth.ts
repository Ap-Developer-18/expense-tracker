// server/auth.ts
import { apiClient } from "@/lib/api-client";
import { LoginPayload, LoginResponse } from "@/types/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";

export async function login(data: LoginPayload): Promise<LoginResponse> {
  const response = await apiClient.post<LoginResponse>("/auth/login", data);
  await AsyncStorage.setItem("accessToken", response.data.accessToken);
  return response.data;
}
