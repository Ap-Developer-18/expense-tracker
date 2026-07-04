import { PersonnelCreateForm } from "@/components/shared/personnel-create-form";

export default function CreateAccountManager() {
  return (
    <PersonnelCreateForm
      title="Account Manager"
      onCreate={async (data) => {
        // TODO: await api.post("/account-managers", data);
      }}
    />
  );
}
