import { PersonnelListScreen } from "@/components/shared/personnel-list-screen";
import { getFieldManagers } from "@/server/field-manager";
import { useQuery } from "@tanstack/react-query";
import { Layers } from "lucide-react-native";

export default function FieldManagersScreen() {
  const {
    data: fieldManagers = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["field-managers"],
    queryFn: getFieldManagers,
  });

  if (isLoading) return null;

  if (isError) return null;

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
