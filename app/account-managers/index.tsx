import { PersonnelListScreen } from "@/components/shared/personnel-list-screen";
import { Users } from "lucide-react-native";

const accountManagers = [
  { id: "1", name: "Satish Rawat", username: "satish_acc", date: "2026-07-02" },
];

export default function AccountManagersScreen() {
  return (
    <PersonnelListScreen
      title="Account Managers"
      description="Verify system architecture layer"
      icon={Users}
      basePath="/account-managers"
      data={accountManagers}
    />
  );
}
