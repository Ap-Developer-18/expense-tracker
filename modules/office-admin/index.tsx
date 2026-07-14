// modules/office-admin/index.tsx
import { useAuth } from "@/auth";
import { Box } from "@/components/ui/box";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { getFieldManagers } from "@/server/field-manager";
import { getProjects } from "@/server/projects";
import { Project } from "@/types/project";
import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronRight, FolderKanban, Users } from "lucide-react-native";
import { ActivityIndicator, ScrollView, TouchableOpacity } from "react-native";

type Tab = "projects" | "field-managers";

export default function OfficeAdminDashboard() {
  const router = useRouter();
  const { user } = useAuth();

  // Tab lives in the URL (?tab=field-managers) instead of local state.
  // This survives push/back navigation — going into a field manager's
  // projects and coming back restores the tab you were on.
  const { tab: tabParam } = useLocalSearchParams<{ tab?: string }>();
  const tab: Tab =
    tabParam === "field-managers" ? "field-managers" : "projects";

  const setTab = (next: Tab) => {
    router.setParams({ tab: next });
  };

  const {
    data: projectsList,
    isLoading: projectsLoading,
    isError: projectsError,
  } = useQuery({
    queryKey: ["projects"],
    queryFn: () => getProjects(),
    enabled: tab === "projects",
  });

  const {
    data: fieldManagers,
    isLoading: fmLoading,
    isError: fmError,
  } = useQuery({
    queryKey: ["field-managers"],
    queryFn: () => getFieldManagers(),
    enabled: tab === "field-managers",
  });

  return (
    <Box className="flex-1 bg-background">
      <VStack space="xs" className="mb-5">
        <Heading className="text-2xl text-center font-semibold">
          Welcome {user?.fullName || "Office Admin"}
        </Heading>
      </VStack>

      <HStack className="gap-x-2 mb-2">
        <TouchableOpacity
          onPress={() => setTab("projects")}
          className={`flex-1 py-2.5 rounded-xl items-center border flex-row justify-center gap-x-1.5 ${
            tab === "projects" ? "bg-primary border-primary" : "border-border"
          }`}
        >
          <FolderKanban
            size={14}
            color={
              tab === "projects" ? "white" : "rgb(var(--muted-foreground))"
            }
          />
          <Text
            className={`text-sm font-semibold ${
              tab === "projects" ? "text-white" : "text-muted-foreground"
            }`}
          >
            Projects
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setTab("field-managers")}
          className={`flex-1 py-2.5 rounded-xl items-center border flex-row justify-center gap-x-1.5 ${
            tab === "field-managers"
              ? "bg-primary border-primary"
              : "border-border"
          }`}
        >
          <Users
            size={14}
            color={
              tab === "field-managers"
                ? "white"
                : "rgb(var(--muted-foreground))"
            }
          />
          <Text
            className={`text-sm font-semibold ${
              tab === "field-managers" ? "text-white" : "text-muted-foreground"
            }`}
          >
            Field Managers
          </Text>
        </TouchableOpacity>
      </HStack>

      <Text className="text-xs text-muted-foreground text-center mb-4">
        {tab === "projects"
          ? "Tap a project to assign or manage its team"
          : "Tap a field manager to view their projects and expenses"}
      </Text>

      {tab === "projects" ? (
        projectsLoading ? (
          <Box className="flex-1 items-center justify-center">
            <ActivityIndicator color="rgb(var(--primary))" />
          </Box>
        ) : projectsError ? (
          <Box className="flex-1 items-center justify-center px-6">
            <Text className="text-sm text-muted-foreground text-center">
              Failed to load projects
            </Text>
          </Box>
        ) : !projectsList || projectsList.length === 0 ? (
          <Box className="flex-1 items-center justify-center">
            <Text className="text-sm text-muted-foreground">
              No projects yet.
            </Text>
          </Box>
        ) : (
          <ScrollView showsVerticalScrollIndicator={false}>
            <VStack space="md" className="gap-y-2.5">
              {projectsList.map((proj: Project) => (
                <TouchableOpacity
                  key={proj.id}
                  onPress={() =>
                    router.push(`/office-admin/projects/${proj.id}`)
                  }
                  className={`w-full bg-card border p-5 rounded-2xl flex-row justify-between items-center ${
                    proj.isActive
                      ? "border-border"
                      : "border-border/40 opacity-75"
                  }`}
                >
                  <VStack space="xs" className="flex-1">
                    <HStack className="items-center gap-x-2">
                      <Text className="text-base font-semibold text-foreground">
                        {proj.name}
                      </Text>
                      <Box
                        className={`px-1.5 py-0.5 rounded-md ${
                          proj.isActive ? "bg-primary/10" : "bg-muted"
                        }`}
                      >
                        <Text
                          className={`text-[10px] font-bold uppercase ${
                            proj.isActive
                              ? "text-primary"
                              : "text-muted-foreground"
                          }`}
                        >
                          {proj.isActive ? "Active" : "Inactive"}
                        </Text>
                      </Box>
                    </HStack>
                    <Text className="text-xs text-muted-foreground">
                      {proj.location} · Tap to assign team
                    </Text>
                  </VStack>
                  <ChevronRight
                    size={18}
                    color="rgb(var(--muted-foreground))"
                  />
                </TouchableOpacity>
              ))}
            </VStack>
          </ScrollView>
        )
      ) : fmLoading ? (
        <Box className="flex-1 items-center justify-center">
          <ActivityIndicator color="rgb(var(--primary))" />
        </Box>
      ) : fmError ? (
        <Box className="flex-1 items-center justify-center px-6">
          <Text className="text-sm text-muted-foreground text-center">
            Failed to load field managers
          </Text>
        </Box>
      ) : !fieldManagers || fieldManagers.length === 0 ? (
        <Box className="flex-1 items-center justify-center">
          <Text className="text-sm text-muted-foreground">
            No field managers yet.
          </Text>
        </Box>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          <VStack space="md" className="gap-y-2.5">
            {fieldManagers.map((fm: any) => (
              <TouchableOpacity
                key={fm.id}
                onPress={() =>
                  router.push(`/office-admin/field-managers/${fm.id}`)
                }
                className="w-full bg-card border border-border p-5 rounded-2xl flex-row justify-between items-center"
              >
                <VStack space="xs" className="flex-1">
                  <Text className="text-base font-semibold text-foreground">
                    {fm.fullName}
                  </Text>
                  <Text className="text-xs text-muted-foreground">
                    @{fm.userName} · Tap to view projects & expenses
                  </Text>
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
