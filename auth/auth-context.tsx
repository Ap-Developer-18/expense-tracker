import { login as loginApi } from "@/server/auth";
import { LoginPayload } from "@/types/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import React, { createContext, useContext, useEffect, useState } from "react";
import { Role } from "./roles";
import { setSessionExpiredHandler } from "./session-events";

type User = {
  id: string;
  fullName: string;
  userName: string;
  role: Role;
  superAdmin?: {
    id: string;
    fullName: string;
  };
};

type AuthContextType = {
  role: Role | null;
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (data: LoginPayload) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = async () => {
    await AsyncStorage.multiRemove(["accessToken", "user"]);
    setUser(null);
  };

  useEffect(() => {
    let isMounted = true;

    (async () => {
      try {
        const [storedUser, storedToken] = await AsyncStorage.multiGet([
          "user",
          "accessToken",
        ]);
        const userValue = storedUser[1];
        const tokenValue = storedToken[1];

        if (userValue && tokenValue && isMounted) {
          setUser(JSON.parse(userValue));
        }
      } catch (err) {
        console.warn("Auth hydration failed:", err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    })();

    setSessionExpiredHandler(async () => {
      await logout();
      router.replace("/login");
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const login = async (data: LoginPayload) => {
    const response = await loginApi(data);
    const loggedInUser: User = {
      id: response.user.id,
      fullName: response.user.fullName,
      userName: response.user.userName,
      role: response.user.role as Role,
      superAdmin: response.user.superAdmin,
    };

    await AsyncStorage.multiSet([
      ["user", JSON.stringify(loggedInUser)],
      ["accessToken", response.accessToken],
    ]);

    setUser(loggedInUser);
  };

  return (
    <AuthContext.Provider
      value={{
        role: user?.role ?? null,
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
