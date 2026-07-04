import React from "react";
import { useAuth } from "./auth-context";
import { Role } from "./roles";

type Props = {
  roles: Role[];
  children: React.ReactNode;
};

export default function RoleGuard({ roles, children }: Props) {
  const { role, isAuthenticated, isLoading } = useAuth();

  if (isLoading) return null;

  if (!isAuthenticated) return null;

  if (!role || !roles.includes(role)) return null;

  return <>{children}</>;
}
