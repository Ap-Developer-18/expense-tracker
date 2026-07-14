import { Box } from "@/components/ui/box";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import {
  deleteFieldManager,
  getFieldManagerById,
  updateFieldManager,
} from "@/server/field-manager";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, Pencil, Trash2, User } from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { z } from "zod";

export const fieldManagerEditSchema = z.object({
  fullName: z.string().min(3, "Naam kam se kam 3 characters ka hona chahiye"),
  userName: z.string().min(1, "Username required hai"),
  passcode: z
    .string()
    .optional()
    .refine((val) => !val || val.length >= 4, {
      message: "Passcode kam se kam 4 characters ka hona chahiye",
    }),
});
export type FieldManagerEditValues = z.infer<typeof fieldManagerEditSchema>;

export const accountManagerEditSchema = fieldManagerEditSchema;
export type AccountManagerEditValues = z.infer<typeof accountManagerEditSchema>;

export const officeAdminEditSchema = fieldManagerEditSchema;
export type OfficeAdminEditValues = z.infer<typeof officeAdminEditSchema>;

export default function FieldManagerDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [userName, setUserName] = useState("");
  const [passcode, setPasscode] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const {
    data: fieldManager,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["field-manager", id],
    queryFn: () => getFieldManagerById(id),
  });

  const updateMutation = useMutation({
    mutationFn: (data: {
      fullName?: string;
      userName?: string;
      passcode?: string;
    }) => updateFieldManager(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["field-manager", id] });
      queryClient.invalidateQueries({ queryKey: ["field-managers"] });
      setEditOpen(false);
      setPasscode("");
      setErrors({});
    },
  });

  const toggleMutation = useMutation({
    mutationFn: (isActive: boolean) => updateFieldManager(id, { isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["field-manager", id] });
      queryClient.invalidateQueries({ queryKey: ["field-managers"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteFieldManager(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["field-managers"] });
      router.replace("/field-managers");
    },
  });

  const openEdit = () => {
    if (!fieldManager) return;
    setFullName(fieldManager.fullName);
    setUserName(fieldManager.userName);
    setPasscode("");
    setErrors({});
    setEditOpen(true);
  };

  const submitEdit = () => {
    const result = fieldManagerEditSchema.safeParse({
      fullName,
      userName,
      passcode: passcode.trim() || undefined,
    });

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        fieldErrors[issue.path[0] as string] = issue.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    const payload: any = {
      fullName: result.data.fullName,
      userName: result.data.userName,
    };
    if (result.data.passcode) payload.passcode = result.data.passcode;
    updateMutation.mutate(payload);
  };

  if (isLoading) {
    return (
      <Box className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator color="rgb(var(--primary))" />
      </Box>
    );
  }

  if (isError || !fieldManager) {
    return (
      <Box className="flex-1 items-center justify-center bg-background px-6">
        <Text className="text-sm text-muted-foreground text-center">
          Field Manager not found
        </Text>
      </Box>
    );
  }

  return (
    <Box className="flex-1 bg-background">
      <HStack className="items-center gap-x-3 mb-6 border-b border-border pb-4">
        <TouchableOpacity
          onPress={() => router.replace("/field-managers")}
          className="p-2 bg-secondary rounded-xl border border-border"
        >
          <ArrowLeft size={16} color="rgb(var(--foreground))" />
        </TouchableOpacity>
        <Heading className="text-lg font-bold text-foreground">
          Field Manager Details
        </Heading>
      </HStack>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Box className="bg-card border border-border rounded-2xl p-5 mb-4">
          <HStack className="items-center gap-x-3 mb-3">
            <Box className="size-12 rounded-2xl bg-primary/10 items-center justify-center">
              <User size={20} color="rgb(var(--primary))" />
            </Box>
            <VStack className="flex-1">
              <Heading className="text-lg font-bold text-foreground">
                {fieldManager.fullName}
              </Heading>
              <Text className="text-xs text-muted-foreground">
                @{fieldManager.userName}
              </Text>
            </VStack>
            <Box
              className={`px-2 py-1 rounded-md ${
                fieldManager.isActive ? "bg-primary/10" : "bg-muted"
              }`}
            >
              <Text
                className={`text-[10px] font-bold uppercase ${
                  fieldManager.isActive
                    ? "text-primary"
                    : "text-muted-foreground"
                }`}
              >
                {fieldManager.isActive ? "Active" : "Inactive"}
              </Text>
            </Box>
          </HStack>

          <Text className="text-xs text-muted-foreground mt-1">
            Created: {new Date(fieldManager.createdAt).toLocaleDateString()}
          </Text>
          <Text className="text-xs text-muted-foreground">
            Last updated:{" "}
            {new Date(fieldManager.updatedAt).toLocaleDateString()}
          </Text>
        </Box>

        <VStack space="sm" className="gap-y-2.5">
          <TouchableOpacity
            onPress={openEdit}
            className="w-full flex-row items-center justify-center gap-x-2 py-3.5 rounded-xl border border-border bg-card"
          >
            <Pencil size={16} color="rgb(var(--foreground))" />
            <Text className="text-sm font-semibold text-foreground">
              Edit Details
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => toggleMutation.mutate(!fieldManager.isActive)}
            className="w-full flex-row items-center justify-center gap-x-2 py-3.5 rounded-xl border border-border bg-card"
          >
            <Text className="text-sm font-semibold text-foreground">
              {fieldManager.isActive ? "Mark as Inactive" : "Mark as Active"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setDeleteConfirmOpen(true)}
            className="w-full flex-row items-center justify-center gap-x-2 py-3.5 rounded-xl bg-destructive/10"
          >
            <Trash2 size={16} color="rgb(var(--destructive))" />
            <Text className="text-sm font-semibold text-destructive">
              Delete Field Manager
            </Text>
          </TouchableOpacity>
        </VStack>
      </ScrollView>

      <Modal visible={editOpen} animationType="slide" transparent>
        <Box className="flex-1 justify-end bg-black/40">
          <Box className="bg-background rounded-t-3xl p-5">
            <Heading className="text-base font-bold mb-4">
              Edit Field Manager
            </Heading>

            <Text className="text-xs text-muted-foreground mb-1">
              Full Name (As per Aadhar)
            </Text>
            <TextInput
              value={fullName}
              onChangeText={setFullName}
              className="border border-border rounded-xl p-3 mb-1 text-foreground"
            />
            {errors.fullName ? (
              <Text className="text-xs text-destructive mb-2">
                {errors.fullName}
              </Text>
            ) : (
              <Box className="mb-2" />
            )}

            <Text className="text-xs text-muted-foreground mb-1">Username</Text>
            <TextInput
              value={userName}
              onChangeText={setUserName}
              autoCapitalize="none"
              className="border border-border rounded-xl p-3 mb-1 text-foreground"
            />
            {errors.userName ? (
              <Text className="text-xs text-destructive mb-2">
                {errors.userName}
              </Text>
            ) : (
              <Box className="mb-2" />
            )}

            <Text className="text-xs text-muted-foreground mb-1">
              New Passcode (optional)
            </Text>
            <TextInput
              value={passcode}
              onChangeText={setPasscode}
              secureTextEntry
              placeholder="Leave blank to keep unchanged"
              className="border border-border rounded-xl p-3 mb-1 text-foreground"
            />
            {errors.passcode ? (
              <Text className="text-xs text-destructive mb-3">
                {errors.passcode}
              </Text>
            ) : (
              <Box className="mb-3" />
            )}

            <HStack className="gap-x-2">
              <TouchableOpacity
                onPress={() => {
                  setEditOpen(false);
                  setErrors({});
                }}
                className="flex-1 py-3 rounded-xl items-center border border-border"
              >
                <Text className="text-sm font-semibold">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={submitEdit}
                disabled={updateMutation.isPending}
                className="flex-1 py-3 rounded-xl items-center bg-primary"
              >
                <Text className="text-sm font-semibold text-white">
                  {updateMutation.isPending ? "Saving..." : "Save"}
                </Text>
              </TouchableOpacity>
            </HStack>
          </Box>
        </Box>
      </Modal>

      <Modal visible={deleteConfirmOpen} animationType="fade" transparent>
        <Box className="flex-1 items-center justify-center bg-black/40 px-6">
          <Box className="bg-background rounded-2xl p-5 w-full max-w-sm">
            <Heading className="text-base font-bold mb-2">
              Delete Field Manager
            </Heading>
            <Text className="text-sm text-muted-foreground mb-5">
              Are you sure? This action cannot be undone.
            </Text>
            <HStack className="gap-x-2">
              <TouchableOpacity
                onPress={() => setDeleteConfirmOpen(false)}
                className="flex-1 py-3 rounded-xl items-center border border-border"
              >
                <Text className="text-sm font-semibold">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setDeleteConfirmOpen(false);
                  deleteMutation.mutate();
                }}
                disabled={deleteMutation.isPending}
                className="flex-1 py-3 rounded-xl items-center bg-destructive"
              >
                <Text className="text-sm font-semibold text-white">
                  {deleteMutation.isPending ? "Deleting..." : "Delete"}
                </Text>
              </TouchableOpacity>
            </HStack>
          </Box>
        </Box>
      </Modal>
    </Box>
  );
}
