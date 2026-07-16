// app/office-admin/field-managers/[id]/projects/index.tsx
import { Box } from "@/components/ui/box";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { useThemeColor } from "@/lib/theme-colors";
import { getFieldManagerProjects } from "@/server/assignment";
import { getFieldManagerById } from "@/server/field-manager";
import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, ChevronRight, MapPin } from "lucide-react-native";
import { ActivityIndicator, ScrollView, TouchableOpacity } from "react-native";

export default function OfficeAdminFieldManagerProjects() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  // Primary Hooks and System Theme Bindings
  const primaryColor = useThemeColor("primary");
  const foregroundColor = useThemeColor("foreground");
  const mutedForeground = useThemeColor("mutedForeground");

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
      <Box className="flex-1 bg-background">
        <HStack className="items-center gap-x-3 mb-4 border-b border-border pb-4 pt-2">
          <TouchableOpacity
            onPress={() => router.back()}
            activeOpacity={0.7}
            className="p-2 bg-card rounded-xl border border-border shadow-sm"
          >
            <ArrowLeft size={16} color={foregroundColor} />
          </TouchableOpacity>
          <VStack className="flex-1">
            <Heading className="text-lg font-bold text-foreground font-poppins">
              {fieldManager?.fullName || "Field Manager"}'s Projects
            </Heading>
            {fieldManager ? (
              <Text className="text-xs text-muted-foreground font-medium mt-0.5">
                @{fieldManager.userName}
              </Text>
            ) : null}
          </VStack>
        </HStack>

        <Text className="text-xs text-muted-foreground font-medium mb-5 mt-1">
          Assigned on the following projects — tap one to review expenses
        </Text>

        {isLoading ? (
          <Box className="flex-1 items-center justify-center py-12">
            <ActivityIndicator color={primaryColor} />
          </Box>
        ) : !assignments || assignments.length === 0 ? (
          <Box className="flex-1 items-center justify-center py-16">
            <Text className="text-sm text-muted-foreground font-medium">
              Not assigned to any project yet
            </Text>
          </Box>
        ) : (
          <ScrollView showsVerticalScrollIndicator={false}>
            <VStack space="md" className="gap-y-2.5 pb-6">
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
                    activeOpacity={0.7}
                    className="w-full bg-card border border-border/70 p-5 rounded-2xl flex-row justify-between items-center shadow-sm"
                  >
                    <VStack space="xs" className="flex-1">
                      <HStack className="items-center gap-x-2">
                        <Text className="text-base font-bold text-foreground font-poppins">
                          {a.project.name}
                        </Text>
                        <Box
                          className={`px-2 py-0.5 rounded-md ${
                            effectivelyActive ? "bg-secondary" : "bg-muted"
                          }`}
                        >
                          <Text
                            className={`text-[9px] font-bold ${
                              effectivelyActive
                                ? "text-foreground"
                                : "text-muted-foreground"
                            }`}
                          >
                            {effectivelyActive ? "Active" : "Inactive"}
                          </Text>
                        </Box>
                      </HStack>
                      <HStack className="items-center gap-x-1 mt-1">
                        <MapPin size={12} color={mutedForeground} />
                        <Text className="text-xs text-muted-foreground font-medium">
                          {a.project.location} · Tap to view expenses
                        </Text>
                      </HStack>
                    </VStack>
                    <ChevronRight size={18} color={mutedForeground} />
                  </TouchableOpacity>
                );
              })}
            </VStack>
          </ScrollView>
        )}
      </Box>
    </Box>
  );
}
