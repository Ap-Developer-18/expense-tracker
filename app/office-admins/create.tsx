// app/office-admins/create.tsx
import { PersonnelCreateForm } from "@/components/shared/personnel-create-form";

export default function CreateOfficeAdmin() {
  return (
    <PersonnelCreateForm
      title="Office Admin"
      onCreate={async (data) => {
        // TODO: await api.post("/office-admins", data);
      }}
    />
  );
}
