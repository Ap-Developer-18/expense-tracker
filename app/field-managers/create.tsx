import { PersonnelCreateForm } from "@/components/shared/personnel-create-form";
import { FieldManagerFormValues } from "@/server/field-manager";
import { createFieldManager } from "@/types/field-manager";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";

function useCreateFieldManager() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: FieldManagerFormValues) => createFieldManager(data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["field-managers"],
      });
    },

    onError: (error) => {
      console.log("Create Field Manager Error:", error);
    },
  });
}

export default function CreateFieldManager() {
  const router = useRouter();

  const { mutateAsync, isPending } = useCreateFieldManager();

  const handleCreate = async (data: FieldManagerFormValues) => {
    try {
      await mutateAsync(data);
      router.back();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <PersonnelCreateForm
      title="Field Manager"
      isLoading={isPending}
      onCreate={handleCreate}
    />
  );
}
