import { useAuth } from "@/auth";
import { Role } from "@/auth/roles";
import { Box } from "@/components/ui/box";
import SuperAdminDashboard from "@/modules/super-admin";

export default function Dashboard() {
  const { role } = useAuth();

  return (
    <Box className="flex-1">
      {(() => {
        switch (role) {
          case Role.SUPER_ADMIN:
            return <SuperAdminDashboard />;
          case Role.OFFICE_ADMIN:
            return "";
          case Role.ACCOUNT_MANAGER:
            return "";
          case Role.FIELD_MANAGER:
            return "";
          default:
            return null;
        }
      })()}
    </Box>
  );
}
