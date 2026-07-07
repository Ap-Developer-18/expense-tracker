import { PersonnelListScreen } from "@/components/shared/personnel-list-screen";
import { getAccountManagers } from "@/server/account-manager";
import { useQuery } from "@tanstack/react-query";
import { Users } from "lucide-react-native";

export default function AccountManagersScreen() {
  const {
    data: accountManagers = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["account-managers"],
    queryFn: getAccountManagers,
  });

  if (isLoading) return null;

  if (isError) return null;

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
