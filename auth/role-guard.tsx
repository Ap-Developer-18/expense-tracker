import { useThemeColor } from "@/lib/theme-colors";
import React from "react";
import { ActivityIndicator, View } from "react-native";
import { useAuth } from "./auth-context";
import { Role } from "./roles";

type Props = {
  roles: Role[];
  children: React.ReactNode;
};

export default function RoleGuard({ roles, children }: Props) {
  const { role, isAuthenticated, isLoading } = useAuth();
  const primaryColor = useThemeColor("primary");

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator color={primaryColor} />
      </View>
    );
  }

  if (!isAuthenticated || !role || !roles.includes(role)) {
    return null;
  }

  return <>{children}</>;
}
