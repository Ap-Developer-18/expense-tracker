import { PersonnelCreateForm } from "@/components/shared/personnel-create-form";
import { createAccountManager } from "@/server/account-manager";
import { AccountManagerFormValues } from "@/types/account-manager";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";

function useCreateAccountManager() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: AccountManagerFormValues) => createAccountManager(data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["account-managers"],
      });
    },

    onError: (error) => {
      console.log("Create Account Manager Error:", error);
    },
  });
}

export default function CreateAccountManager() {
  const router = useRouter();

  const { mutateAsync, isPending } = useCreateAccountManager();

  const handleCreate = async (data: AccountManagerFormValues) => {
    try {
      await mutateAsync(data);
      router.back();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <PersonnelCreateForm
      title="Account Manager"
      isLoading={isPending}
      onCreate={handleCreate}
    />
  );
}
