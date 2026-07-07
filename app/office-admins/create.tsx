import { PersonnelCreateForm } from "@/components/shared/personnel-create-form";
import { createOfficeAdmin } from "@/server/office-admin";
import { OfficeAdminFormValues } from "@/types/office-admin";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";

function useCreateOfficeAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: OfficeAdminFormValues) => createOfficeAdmin(data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["office-admins"],
      });
    },
    onError: (error) => {
      console.log("Create Office Admin Error:", error);
    },
  });
}

export default function CreateOfficeAdmin() {
  const router = useRouter();
  const { mutateAsync, isPending } = useCreateOfficeAdmin();

  const handleCreate = async (data: OfficeAdminFormValues) => {
    try {
      await mutateAsync(data);
      router.back();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <PersonnelCreateForm
      title="Office Admin"
      isLoading={isPending}
      onCreate={handleCreate}
    />
  );
}
