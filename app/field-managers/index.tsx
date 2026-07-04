// app/field-managers/index.tsx
import { PersonnelListScreen } from "@/components/shared/personnel-list-screen";
import { Layers } from "lucide-react-native";

const fieldManagers: {
  id: string;
  name: string;
  username: string;
  date: string;
}[] = [];

export default function FieldManagersScreen() {
  return (
    <PersonnelListScreen
      title="Field Managers"
      description="Verify system architecture layer"
      icon={Layers}
      basePath="/field-managers"
      data={fieldManagers}
    />
  );
}
