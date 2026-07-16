import { Role, useAuth } from "@/auth";
import { useThemeColor } from "@/lib/theme-colors";
import OfficeAdminDashboard from "@/modules/office-admin";
import OfficeAdminScreen from "@/modules/office-admin/office-admin-screen";
import { ActivityIndicator, View } from "react-native";

const OfficeAdmin = () => {
  const { isLoading, role } = useAuth();
  console.log("🔥 OFFICE ADMIN DEBUG:", { isLoading, role });
  const primaryColor = useThemeColor("primary");

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "transparent",
        }}
      >
        <ActivityIndicator color={primaryColor} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      {role === Role.SUPER_ADMIN && <OfficeAdminScreen />}
      {role === Role.OFFICE_ADMIN && <OfficeAdminDashboard />}
    </View>
  );
};

export default OfficeAdmin;
