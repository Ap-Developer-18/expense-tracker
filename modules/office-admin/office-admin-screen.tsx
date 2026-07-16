import { PersonnelListScreen } from "@/components/shared/personnel-list-screen";
import { Box } from "@/components/ui/box";
import { useThemeColor } from "@/lib/theme-colors";
import { getOfficeAdmins } from "@/server/office-admin";
import { useQuery } from "@tanstack/react-query";
import { Layers } from "lucide-react-native";
import { ActivityIndicator, Text } from "react-native";

export default function OfficeAdminScreen() {
  const {
    data: officeAdmin = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["office-admin"],
    queryFn: getOfficeAdmins,
  });

  const primary = useThemeColor("primary");

  if (isLoading) {
    return (
      <Box className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator color={primary} />
      </Box>
    );
  }

  if (isError) {
    return (
      <Box className="flex-1 items-center justify-center bg-background px-6">
        <Text className="text-sm text-muted-foreground text-center">
          Failed to load data
        </Text>
      </Box>
    );
  }

  const formattedData = officeAdmin.map((manager) => ({
    id: manager.id,
    name: manager.fullName,
    username: manager.userName,
    date: manager.createdAt,
  }));

  return (
    <PersonnelListScreen
      title="Office Admin"
      description="Verify system architecture layer"
      icon={Layers}
      basePath="/office-admin"
      data={formattedData}
    />
  );
}
