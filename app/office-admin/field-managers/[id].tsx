// app/office-admin/field-managers/[id].tsx
import { Box } from "@/components/ui/box";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { getFieldManagerProjects } from "@/server/assignment";
import { getFieldManagerById } from "@/server/field-manager";
import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, ChevronRight, MapPin } from "lucide-react-native";
import { ActivityIndicator, ScrollView, TouchableOpacity } from "react-native";

export default function OfficeAdminFieldManagerProjects() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const { data: fieldManager } = useQuery({
    queryKey: ["field-manager", id],
    queryFn: () => getFieldManagerById(id),
  });

  const { data: assignments, isLoading } = useQuery({
    queryKey: ["field-manager-projects", id],
    queryFn: () => getFieldManagerProjects(id),
  });

  return (
    <Box className="flex-1 bg-background">
      <HStack className="items-center gap-x-3 mb-2 border-b border-border pb-4">
        <TouchableOpacity
          onPress={() => router.back()}
          className="p-2 bg-secondary rounded-xl border border-border"
        >
          <ArrowLeft size={16} color="rgb(var(--foreground))" />
        </TouchableOpacity>
        <VStack>
          <Heading className="text-lg font-bold text-foreground">
            {fieldManager?.fullName || "Field Manager"}'s Projects
          </Heading>
          {fieldManager ? (
            <Text className="text-xs text-muted-foreground">
              @{fieldManager.userName}
            </Text>
          ) : null}
        </VStack>
      </HStack>

      <Text className="text-xs text-muted-foreground mb-4 mt-3">
        Assigned on the following projects — tap one to review expenses
      </Text>

      {isLoading ? (
        <Box className="flex-1 items-center justify-center">
          <ActivityIndicator color="rgb(var(--primary))" />
        </Box>
      ) : !assignments || assignments.length === 0 ? (
        <Box className="flex-1 items-center justify-center">
          <Text className="text-sm text-muted-foreground">
            Not assigned to any project yet
          </Text>
        </Box>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          <VStack space="md" className="gap-y-2.5">
            {assignments.map((a: any) => {
              const effectivelyActive = a.isActive && a.project.isActive;
              return (
                <TouchableOpacity
                  key={a.id}
                  onPress={() =>
                    router.push(
                      `/office-admin/field-managers/${id}/projects/${a.project.id}`,
                    )
                  }
                  className="w-full bg-card border border-border p-5 rounded-2xl flex-row justify-between items-center"
                >
                  <VStack space="xs" className="flex-1">
                    <HStack className="items-center gap-x-2">
                      <Text className="text-base font-semibold text-foreground">
                        {a.project.name}
                      </Text>
                      <Box
                        className={`px-1.5 py-0.5 rounded-md ${
                          effectivelyActive ? "bg-primary/10" : "bg-muted"
                        }`}
                      >
                        <Text
                          className={`text-[10px] font-bold uppercase ${
                            effectivelyActive
                              ? "text-primary"
                              : "text-muted-foreground"
                          }`}
                        >
                          {effectivelyActive ? "Active" : "Inactive"}
                        </Text>
                      </Box>
                    </HStack>
                    <HStack className="items-center gap-x-1">
                      <MapPin size={12} color="rgb(var(--muted-foreground))" />
                      <Text className="text-xs text-muted-foreground">
                        {a.project.location} · Tap to view expenses
                      </Text>
                    </HStack>
                  </VStack>
                  <ChevronRight
                    size={18}
                    color="rgb(var(--muted-foreground))"
                  />
                </TouchableOpacity>
              );
            })}
          </VStack>
        </ScrollView>
      )}
    </Box>
  );
}
