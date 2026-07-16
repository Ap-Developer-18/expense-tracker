import { PersonnelListScreen } from "@/components/shared/personnel-list-screen";
import { Box } from "@/components/ui/box";
import { useThemeColor } from "@/lib/theme-colors";
import { getFieldManagers } from "@/server/field-manager";
import { useQuery } from "@tanstack/react-query";
import { Layers } from "lucide-react-native";
import { ActivityIndicator, Text } from "react-native";

export default function FieldManagersScreen() {
  const {
    data: fieldManagers = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["field-managers"],
    queryFn: getFieldManagers,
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

  const formattedData = fieldManagers.map((manager) => ({
    id: manager.id,
    name: manager.fullName,
    username: manager.userName,
    date: manager.createdAt,
  }));

  return (
    <PersonnelListScreen
      title="Field Managers"
      description="Verify system architecture layer"
      icon={Layers}
      basePath="/field-managers"
      data={formattedData}
    />
  );
}
