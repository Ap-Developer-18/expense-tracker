import { PersonnelListScreen } from "@/components/shared/personnel-list-screen";
import { getOfficeAdmins } from "@/server/office-admin";
import { useQuery } from "@tanstack/react-query";
import { UserCheck } from "lucide-react-native";

export default function OfficeAdminsScreen() {
  const {
    data: officeAdmins = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["office-admins"],
    queryFn: getOfficeAdmins,
  });

  if (isLoading) return null;

  if (isError) return null;

  const formattedData = officeAdmins.map((admin) => ({
    id: admin.id,
    name: admin.fullName,
    username: admin.userName,
    date: admin.createdAt,
  }));

  return (
    <PersonnelListScreen
      title="Office Admins"
      description="Verify system architecture layer"
      icon={UserCheck}
      basePath="/office-admins"
      data={formattedData}
    />
  );
}
