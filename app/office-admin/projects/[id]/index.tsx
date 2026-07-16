import { Box } from "@/components/ui/box";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { useThemeColor } from "@/lib/theme-colors";
import { getAccountManagers } from "@/server/account-manager";
import {
  assignAccountManager,
  assignFieldManager,
  getProjectAssignments,
  setAccountManagerAssignmentStatus,
  setFieldManagerAssignmentStatus,
  unassignAccountManager,
  unassignFieldManager,
} from "@/server/assignment";
import { getFieldManagers } from "@/server/field-manager";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  Plus,
  ToggleLeft,
  ToggleRight,
  UserRoundX,
  X,
} from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  TouchableOpacity,
} from "react-native";

type Tab = "field" | "account";

export default function OfficeAdminProjectDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>("field");
  const [pickerOpen, setPickerOpen] = useState(false);

  const primaryColor = useThemeColor("primary");
  const foregroundColor = useThemeColor("foreground");
  const mutedForeground = useThemeColor("mutedForeground");
  const destructiveColor = useThemeColor("destructive");
  const primaryForeground = useThemeColor("primaryForeground");

  const { data: assignments, isLoading } = useQuery({
    queryKey: ["assignments", id],
    queryFn: () => getProjectAssignments(id),
  });

  const { data: allFieldManagers } = useQuery({
    queryKey: ["field-managers"],
    queryFn: () => getFieldManagers(),
  });

  const { data: allAccountManagers } = useQuery({
    queryKey: ["account-managers"],
    queryFn: () => getAccountManagers(),
  });

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["assignments", id] });

  const assignFM = useMutation({
    mutationFn: (fieldManagerId: string) =>
      assignFieldManager(id, fieldManagerId),
    onSuccess: invalidate,
  });

  const unassignFM = useMutation({
    mutationFn: (fieldManagerId: string) =>
      unassignFieldManager(id, fieldManagerId),
    onSuccess: invalidate,
  });

  const assignAM = useMutation({
    mutationFn: (accountManagerId: string) =>
      assignAccountManager(id, accountManagerId),
    onSuccess: invalidate,
  });

  const unassignAM = useMutation({
    mutationFn: (accountManagerId: string) =>
      unassignAccountManager(id, accountManagerId),
    onSuccess: invalidate,
  });

  const toggleFMStatus = useMutation({
    mutationFn: ({
      fieldManagerId,
      isActive,
    }: {
      fieldManagerId: string;
      isActive: boolean;
    }) => setFieldManagerAssignmentStatus(id, fieldManagerId, isActive),
    onSuccess: invalidate,
  });

  const toggleAMStatus = useMutation({
    mutationFn: ({
      accountManagerId,
      isActive,
    }: {
      accountManagerId: string;
      isActive: boolean;
    }) => setAccountManagerAssignmentStatus(id, accountManagerId, isActive),
    onSuccess: invalidate,
  });

  const assignedFieldManagerIds = new Set(
    assignments?.fieldManagers.map((a) => a.fieldManagerId) || [],
  );
  const assignedAccountManagerIds = new Set(
    assignments?.accountManagers.map((a) => a.accountManagerId) || [],
  );

  const availableFieldManagers = (allFieldManagers || []).filter(
    (fm: any) => !assignedFieldManagerIds.has(fm.id),
  );
  const availableAccountManagers = (allAccountManagers || []).filter(
    (am: any) => !assignedAccountManagerIds.has(am.id),
  );

  const currentList =
    tab === "field"
      ? assignments?.fieldManagers || []
      : assignments?.accountManagers || [];

  const currentAvailableList =
    tab === "field" ? availableFieldManagers : availableAccountManagers;

  return (
    <Box className="flex-1 bg-background">
      <HStack className="items-center justify-between gap-x-3 mb-4 border-b border-border pb-4">
        <HStack className="items-center gap-x-3">
          <TouchableOpacity
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace("/office-admin");
              }
            }}
            className="p-2 bg-secondary rounded-xl border border-border"
          >
            <ArrowLeft size={16} color={foregroundColor} />
          </TouchableOpacity>
          <Heading className="text-lg font-bold text-foreground">
            Assign Team
          </Heading>
        </HStack>

        <TouchableOpacity
          onPress={() => setPickerOpen(true)}
          activeOpacity={0.85}
          className="size-10 bg-primary rounded-xl items-center justify-center"
          style={{
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.15,
            shadowRadius: 4,
            elevation: 3,
          }}
        >
          <Plus size={20} color={primaryForeground} />
        </TouchableOpacity>
      </HStack>

      <HStack className="gap-x-2 mb-5">
        <TouchableOpacity
          onPress={() => setTab("field")}
          className={`flex-1 py-2.5 rounded-xl items-center border ${
            tab === "field" ? "bg-primary border-primary" : "border-border"
          }`}
        >
          <Text
            className={`text-sm font-semibold ${
              tab === "field"
                ? "text-primary-foreground"
                : "text-muted-foreground"
            }`}
          >
            Field Managers
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setTab("account")}
          className={`flex-1 py-2.5 rounded-xl items-center border ${
            tab === "account" ? "bg-primary border-primary" : "border-border"
          }`}
        >
          <Text
            className={`text-sm font-semibold ${
              tab === "account"
                ? "text-primary-foreground"
                : "text-muted-foreground"
            }`}
          >
            Account Managers
          </Text>
        </TouchableOpacity>
      </HStack>

      {isLoading ? (
        <Box className="flex-1 items-center justify-center">
          <ActivityIndicator color={primaryColor} />
        </Box>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          <VStack space="md" className="gap-y-2.5">
            {currentList.length === 0 ? (
              <VStack className="items-center bg-card border border-dashed border-border rounded-2xl py-10 px-6 mt-2">
                <Box className="size-12 rounded-full bg-muted items-center justify-center mb-3">
                  <UserRoundX size={22} color={mutedForeground} />
                </Box>
                <Text className="text-sm font-semibold text-foreground text-center">
                  No {tab === "field" ? "field managers" : "account managers"}{" "}
                  assigned yet
                </Text>
                <Text className="text-xs text-muted-foreground text-center mt-1">
                  Tap the + button below to add someone to this project.
                </Text>
              </VStack>
            ) : tab === "field" ? (
              (assignments?.fieldManagers || []).map((a) => (
                <Box
                  key={a.id}
                  className={`w-full bg-card border p-4 rounded-2xl ${
                    a.isActive ? "border-border" : "border-border/40 opacity-70"
                  }`}
                >
                  <HStack className="justify-between items-center">
                    <VStack space="xs" className="flex-1">
                      <HStack className="items-center gap-x-2">
                        <Text className="text-sm font-semibold text-foreground">
                          {a.fieldManager.fullName}
                        </Text>
                        <Box
                          className={`px-1.5 py-0.5 rounded-md ${
                            a.isActive ? "bg-muted" : "bg-muted"
                          }`}
                        >
                          <Text
                            className={`text-[10px] font-bold uppercase ${
                              a.isActive
                                ? "text-foreground"
                                : "text-muted-foreground"
                            }`}
                          >
                            {a.isActive ? "Active" : "Inactive"}
                          </Text>
                        </Box>
                      </HStack>
                      <Text className="text-xs text-muted-foreground">
                        @{a.fieldManager.userName}
                      </Text>
                    </VStack>

                    <HStack className="items-center gap-x-3">
                      <TouchableOpacity
                        onPress={() =>
                          toggleFMStatus.mutate({
                            fieldManagerId: a.fieldManagerId,
                            isActive: !a.isActive,
                          })
                        }
                        className="p-1"
                      >
                        {a.isActive ? (
                          <ToggleRight size={26} color={primaryColor} />
                        ) : (
                          <ToggleLeft size={26} color={mutedForeground} />
                        )}
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => unassignFM.mutate(a.fieldManagerId)}
                        className="p-2 bg-destructive/10 rounded-lg"
                      >
                        <X size={16} color={destructiveColor} />
                      </TouchableOpacity>
                    </HStack>
                  </HStack>
                </Box>
              ))
            ) : (
              (assignments?.accountManagers || []).map((a) => (
                <Box
                  key={a.id}
                  className={`w-full bg-card border p-4 rounded-2xl ${
                    a.isActive ? "border-border" : "border-border/40 opacity-70"
                  }`}
                >
                  <HStack className="justify-between items-center">
                    <VStack space="xs" className="flex-1">
                      <HStack className="items-center gap-x-2">
                        <Text className="text-sm font-semibold text-foreground">
                          {a.accountManager.fullName}
                        </Text>
                        <Box
                          className={`px-1.5 py-0.5 rounded-md ${
                            a.isActive ? "bg-muted" : "bg-muted"
                          }`}
                        >
                          <Text
                            className={`text-[10px] font-bold uppercase ${
                              a.isActive
                                ? "text-foreground"
                                : "text-muted-foreground"
                            }`}
                          >
                            {a.isActive ? "Active" : "Inactive"}
                          </Text>
                        </Box>
                      </HStack>
                      <Text className="text-xs text-muted-foreground">
                        @{a.accountManager.userName}
                      </Text>
                    </VStack>

                    <HStack className="items-center gap-x-3">
                      <TouchableOpacity
                        onPress={() =>
                          toggleAMStatus.mutate({
                            accountManagerId: a.accountManagerId,
                            isActive: !a.isActive,
                          })
                        }
                        className="p-1"
                      >
                        {a.isActive ? (
                          <ToggleRight size={26} color={primaryColor} />
                        ) : (
                          <ToggleLeft size={26} color={mutedForeground} />
                        )}
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => unassignAM.mutate(a.accountManagerId)}
                        className="p-2 bg-destructive/10 rounded-lg"
                      >
                        <X size={16} color={destructiveColor} />
                      </TouchableOpacity>
                    </HStack>
                  </HStack>
                </Box>
              ))
            )}
          </VStack>
        </ScrollView>
      )}

      <Modal
        visible={pickerOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setPickerOpen(false)}
      >
        <Box className="flex-1 justify-end bg-black/40">
          <Box className="bg-background rounded-t-3xl p-5 max-h-[70%]">
            <HStack className="items-center justify-between mb-4">
              <Heading className="text-base font-bold text-foreground">
                {tab === "field" ? "Add Field Manager" : "Add Account Manager"}
              </Heading>
              <TouchableOpacity
                onPress={() => setPickerOpen(false)}
                className="p-1.5 bg-secondary rounded-lg"
              >
                <X size={18} color={foregroundColor} />
              </TouchableOpacity>
            </HStack>

            <ScrollView showsVerticalScrollIndicator={false}>
              <VStack space="sm" className="gap-y-2 pb-2">
                {currentAvailableList.length === 0 ? (
                  <VStack className="items-center py-8 px-4">
                    <Box className="size-12 rounded-full bg-muted items-center justify-center mb-3">
                      <UserRoundX size={22} color={mutedForeground} />
                    </Box>
                    <Text className="text-sm font-semibold text-foreground text-center">
                      Nobody left to add
                    </Text>
                    <Text className="text-xs text-muted-foreground text-center mt-1">
                      {tab === "field"
                        ? "All field managers are already assigned, or none exist yet."
                        : "All account managers are already assigned, or none exist yet."}
                    </Text>
                  </VStack>
                ) : (
                  currentAvailableList.map((person: any) => (
                    <TouchableOpacity
                      key={person.id}
                      onPress={() => {
                        if (tab === "field") assignFM.mutate(person.id);
                        else assignAM.mutate(person.id);
                        setPickerOpen(false);
                      }}
                      className="p-4 border border-border rounded-xl flex-row justify-between items-center bg-card"
                    >
                      <VStack>
                        <Text className="text-sm font-semibold text-foreground">
                          {person.fullName}
                        </Text>
                        <Text className="text-xs text-muted-foreground">
                          @{person.userName}
                        </Text>
                      </VStack>
                      <Box className="size-8 rounded-lg bg-primary/10 items-center justify-center">
                        <Plus size={16} color={primaryColor} />
                      </Box>
                    </TouchableOpacity>
                  ))
                )}
              </VStack>
            </ScrollView>
          </Box>
        </Box>
      </Modal>
    </Box>
  );
}
