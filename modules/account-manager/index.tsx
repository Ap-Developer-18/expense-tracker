import { useAuth } from "@/auth";
import { Box } from "@/components/ui/box";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { getMyProjectsAsAccountManager } from "@/server/assignment";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { ChevronRight, MapPin } from "lucide-react-native";
import { ActivityIndicator, ScrollView, TouchableOpacity } from "react-native";

export default function AccountManagerDashboard() {
  const router = useRouter();
  const { user } = useAuth();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["my-projects-account-manager"],
    queryFn: () => getMyProjectsAsAccountManager(),
  });

  return (
    <Box className="flex-1 bg-background">
      <VStack space="xs" className="mb-6">
        <Heading className="text-2xl text-center font-semibold">
          Welcome {user?.fullName || "Account Manager"}
        </Heading>
        <Text className="text-sm text-center text-muted-foreground">
          Your assigned projects
        </Text>
      </VStack>

      {isLoading ? (
        <Box className="flex-1 items-center justify-center">
          <ActivityIndicator color="rgb(var(--primary))" />
        </Box>
      ) : isError || !data || data.length === 0 ? (
        <Box className="flex-1 items-center justify-center px-6">
          <Text className="text-sm text-muted-foreground text-center">
            {isError ? "Failed to load" : "No Project Yet."}
          </Text>
        </Box>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          <VStack space="md" className="gap-y-2.5">
            {data.map((assignment: any) => (
              <TouchableOpacity
                key={assignment.id}
                onPress={() =>
                  router.push(
                    `/account-managers/projects/${assignment.project.id}`,
                  )
                }
                className="w-full bg-card border border-border p-5 rounded-2xl flex-row justify-between items-center"
              >
                <VStack space="xs" className="flex-1">
                  <Text className="text-base font-semibold text-foreground">
                    {assignment.project.name}
                  </Text>
                  <HStack className="items-center gap-x-1">
                    <MapPin size={12} color="rgb(var(--muted-foreground))" />
                    <Text className="text-xs text-muted-foreground">
                      {assignment.project.location}
                    </Text>
                  </HStack>
                </VStack>
                <ChevronRight size={18} color="rgb(var(--muted-foreground))" />
              </TouchableOpacity>
            ))}
          </VStack>
        </ScrollView>
      )}
    </Box>
  );
}
