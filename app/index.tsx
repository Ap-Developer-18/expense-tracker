import { Role, RoleGuard } from "@/auth";
import SuperAdminDashboard from "@/modules/super-admin";
import { SafeAreaView } from "react-native-safe-area-context";

export default function App() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <RoleGuard roles={[Role.SUPER_ADMIN]}>
        <SuperAdminDashboard />
      </RoleGuard>
    </SafeAreaView>
  );
}
