import { useAuth } from "@/auth";
import { Role } from "@/auth/roles";
import { Box } from "@/components/ui/box";
import AccountManagerDashboard from "@/modules/account-manager";
import FieldManagerDashboard from "@/modules/field-manager";
import OfficeAdminDashboard from "@/modules/office-admin";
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
            return <OfficeAdminDashboard />;
          case Role.ACCOUNT_MANAGER:
            return <AccountManagerDashboard />;
          case Role.FIELD_MANAGER:
            return <FieldManagerDashboard />;
          default:
            return null;
        }
      })()}
    </Box>
  );
}
