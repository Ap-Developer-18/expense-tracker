// app/office-admins/index.tsx
import { PersonnelListScreen } from "@/components/shared/personnel-list-screen";
import { UserCheck } from "lucide-react-native";

// TODO: real data (e.g. useOfficeAdmins() hook -> API call)
const officeAdmins = [
  { id: "1", name: "Aman Punia", username: "aman_office", date: "2026-07-02" },
];

export default function OfficeAdminsScreen() {
  return (
    <PersonnelListScreen
      title="Office Admins"
      description="Verify system architecture layer"
      icon={UserCheck}
      basePath="/office-admins"
      data={officeAdmins}
    />
  );
}
