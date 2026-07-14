import { PersonnelListScreen } from "@/components/shared/personnel-list-screen";
import { getOfficeAdmins } from "@/server/office-admin";
import { useQuery } from "@tanstack/react-query";
import { Layers } from "lucide-react-native";

export default function OfficeAdminScreen() {
  const {
    data: officeAdmin = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["office-admin"],
    queryFn: getOfficeAdmins,
  });

  if (isLoading) return null;

  if (isError) return null;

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
