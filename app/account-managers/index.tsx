import { PersonnelListScreen } from "@/components/shared/personnel-list-screen";
import { Box } from "@/components/ui/box";
import { useThemeColor } from "@/lib/theme-colors";
import { getAccountManagers } from "@/server/account-manager";
import { useQuery } from "@tanstack/react-query";
import { Users } from "lucide-react-native";
import { ActivityIndicator, Text } from "react-native";

export default function AccountManagersScreen() {
  const {
    data: accountManagers = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["account-managers"],
    queryFn: getAccountManagers,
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

  const formattedData = accountManagers.map((manager) => ({
    id: manager.id,
    name: manager.fullName,
    username: manager.userName,
    date: manager.createdAt,
  }));

  return (
    <PersonnelListScreen
      title="Account Managers"
      description="Verify system architecture layer"
      icon={Users}
      basePath="/account-managers"
      data={formattedData}
    />
  );
}
