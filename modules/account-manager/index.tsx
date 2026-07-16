// modules/account-manager/index.tsx
import { useAuth } from "@/auth";
import { Box } from "@/components/ui/box";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { useThemeColor } from "@/lib/theme-colors";
import { getMyProjectsAsAccountManager } from "@/server/assignment";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { ChevronRight, MapPin } from "lucide-react-native";
import { ActivityIndicator, ScrollView, TouchableOpacity } from "react-native";

export default function AccountManagerDashboard() {
  const router = useRouter();
  const { user } = useAuth();

  const mutedForeground = useThemeColor("mutedForeground");

  const { data, isLoading, isError } = useQuery({
    queryKey: ["my-projects-account-manager"],
    queryFn: () => getMyProjectsAsAccountManager(),
  });

  return (
    <Box className="flex-1 bg-background pt-2">
      <VStack space="xs" className="mb-5">
        <Text className="text-xs font-semibold text-muted-foreground">
          Overview
        </Text>
        <Heading className="text-2xl font-bold text-foreground font-poppins">
          Welcome {user?.fullName || "Account Manager"}
        </Heading>
        <Text className="text-xs text-muted-foreground font-medium">
          Your assigned projects for operations
        </Text>
      </VStack>

      {isLoading ? (
        <Box className="flex-1 items-center justify-center py-12">
          <ActivityIndicator className="text-foreground" />
        </Box>
      ) : isError || !data || data.length === 0 ? (
        <Box className="flex-1 items-center justify-center py-16 px-6">
          <Text className="text-sm text-muted-foreground font-medium text-center">
            {isError ? "Failed to load projects" : "No projects assigned yet."}
          </Text>
        </Box>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          <VStack space="md" className="gap-y-2.5 pb-6">
            {data.map((assignment: any) => (
              <TouchableOpacity
                key={assignment.id}
                onPress={() =>
                  router.push(
                    `/account-managers/projects/${assignment.project.id}`,
                  )
                }
                activeOpacity={0.7}
                className="w-full bg-card border border-border/70 p-5 rounded-2xl flex-row justify-between items-center shadow-sm"
              >
                <VStack space="xs" className="flex-1">
                  <Text className="text-base font-bold text-foreground font-poppins">
                    {assignment.project.name}
                  </Text>
                  <HStack className="items-center gap-x-1 mt-1">
                    <MapPin size={12} color={mutedForeground} />
                    <Text className="text-xs text-muted-foreground font-medium">
                      {assignment.project.location}
                    </Text>
                  </HStack>
                </VStack>
                <ChevronRight size={18} color={mutedForeground} />
              </TouchableOpacity>
            ))}
          </VStack>
        </ScrollView>
      )}
    </Box>
  );
}
