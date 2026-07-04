// app/projects/index.tsx
import { Box } from "@/components/ui/box";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { getProjects, updateProject } from "@/server/projects";
import { Project } from "@/types/project";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { ArrowLeft, Plus, ToggleLeft, ToggleRight } from "lucide-react-native";
import { ActivityIndicator, ScrollView, TouchableOpacity } from "react-native";

function getLastActiveText(project: Project): string {
  if (project.isActive) return "Active now";

  const updated = new Date(project.updatedAt);
  const diffMs = Date.now() - updated.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays < 1) return "Just deactivated";
  if (diffDays === 1) return "Active 1 day ago";
  if (diffDays < 7) return `Active ${diffDays} days ago`;
  const weeks = Math.floor(diffDays / 7);
  return `Active ${weeks} week${weeks > 1 ? "s" : ""} ago`;
}

export default function ProjectsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const {
    data: projectsList,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["projects"],
    queryFn: () => getProjects(),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      updateProject(id, { isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
    onError: (err) => {
      console.log("Failed to toggle project status", err);
    },
  });

  const toggleProjectStatus = (project: Project, e: any) => {
    e.stopPropagation();
    toggleMutation.mutate({ id: project.id, isActive: !project.isActive });
  };

  return (
    <Box className="flex-1 bg-background">
      <HStack className="items-center justify-between gap-x-3 mb-6 border-b border-border pb-4">
        <HStack className="items-center gap-x-3">
          <TouchableOpacity
            onPress={() => router.replace("/dashboard")}
            className="p-2 bg-secondary rounded-xl border border-border"
          >
            <ArrowLeft size={16} color="rgb(var(--foreground))" />
          </TouchableOpacity>
          <Heading className="text-xl font-bold text-foreground">
            Projects
          </Heading>
        </HStack>

        <TouchableOpacity
          onPress={() => router.push("/projects/create")}
          className="size-10 bg-primary rounded-xl items-center justify-center shadow-sm active:opacity-90"
        >
          <Plus size={20} className="text-secondary" />
        </TouchableOpacity>
      </HStack>

      {isLoading ? (
        <Box className="flex-1 items-center justify-center">
          <ActivityIndicator color="rgb(var(--primary))" />
        </Box>
      ) : isError ? (
        <Box className="flex-1 items-center justify-center px-6">
          <Text className="text-sm text-muted-foreground text-center">
            {(error as any)?.message || "Failed to load projects"}
          </Text>
        </Box>
      ) : !projectsList || projectsList.length === 0 ? (
        <Box className="flex-1 items-center justify-center">
          <Text className="text-sm text-muted-foreground">
            No projects yet. Tap + to create one.
          </Text>
        </Box>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          <VStack space="md" className="gap-y-2.5">
            {projectsList.map((proj) => (
              <TouchableOpacity
                key={proj.id}
                onPress={() => router.push(`/projects/${proj.id}`)}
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
                    {getLastActiveText(proj)}
                  </Text>
                </VStack>

                <HStack className="items-center gap-x-4">
                  <TouchableOpacity
                    onPress={(e) => toggleProjectStatus(proj, e)}
                    className="p-1"
                  >
                    {proj.isActive ? (
                      <ToggleRight size={28} color="rgb(var(--primary))" />
                    ) : (
                      <ToggleLeft
                        size={28}
                        color="rgb(var(--muted-foreground))"
                      />
                    )}
                  </TouchableOpacity>
                  <Text className="text-xs text-primary font-medium">
                    Configure
                  </Text>
                </HStack>
              </TouchableOpacity>
            ))}
          </VStack>
        </ScrollView>
      )}
    </Box>
  );
}
