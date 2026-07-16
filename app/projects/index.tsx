import NoDataIllustration from "@/assets/no-data.svg";
import { Box } from "@/components/ui/box";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { useThemeColor } from "@/lib/theme-colors";
import { getProjects } from "@/server/projects";
import { Project } from "@/types/project";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { ArrowLeft, Plus } from "lucide-react-native";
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

  const {
    data: projectsList,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["projects"],
    queryFn: () => getProjects(),
  });

  const hasProjects = !!projectsList && projectsList.length > 0;
  const foreground = useThemeColor("foreground");

  return (
    <Box className="flex-1 bg-background">
      <HStack className="items-center justify-between gap-x-3 mb-6 border-b border-border pb-4">
        <HStack className="items-center gap-x-3">
          <TouchableOpacity
            onPress={() => router.replace("/dashboard")}
            className="p-2 bg-secondary rounded-xl border border-border"
          >
            <ArrowLeft size={16} color={foreground} />
          </TouchableOpacity>
          <Heading className="text-xl font-bold text-foreground">
            Projects
          </Heading>
        </HStack>

        {hasProjects && (
          <TouchableOpacity
            onPress={() => router.push("/projects/create")}
            className="size-10 bg-primary rounded-xl items-center justify-center shadow-sm active:opacity-90"
          >
            <Plus size={20} className="text-secondary" />
          </TouchableOpacity>
        )}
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
      ) : !hasProjects ? (
        <Box className="flex-1 items-center justify-center px-8">
          <VStack space="md" className="items-center gap-y-4">
            <NoDataIllustration width={280} height={220} />
            <VStack space="xs" className="items-center gap-y-1">
              <Text className="text-base font-semibold text-foreground">
                No projects yet
              </Text>
              <Text className="text-sm text-muted-foreground text-center">
                Create your first project to get started with your workspace.
              </Text>
            </VStack>
            <TouchableOpacity
              onPress={() => router.push("/projects/create")}
              className="flex-row items-center gap-x-2 bg-primary px-5 py-3 rounded-xl shadow-sm active:opacity-90 mt-2"
            >
              <Plus size={18} className="text-secondary" />
              <Text className="text-sm font-semibold text-secondary">
                Create Project
              </Text>
            </TouchableOpacity>
          </VStack>
        </Box>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          <VStack space="md" className="gap-y-2.5">
            {projectsList!.map((proj) => (
              <TouchableOpacity
                key={proj.id}
                onPress={() => router.push(`/projects/${proj.id}`)}
                activeOpacity={0.85}
                className="mb-4 rounded-xl border border-border bg-card p-5 shadow-sm"
              >
                <HStack className="justify-between items-start">
                  <HStack className="flex-1 gap-x-3">
                    {/* Status Dot */}
                    <Box
                      className={`h-12 w-1.5 rounded-full ${
                        proj.isActive ? "bg-emerald-500" : "bg-red-500"
                      }`}
                    />

                    <VStack className="flex-1">
                      <HStack className="items-center gap-x-2">
                        <Text className="text-lg font-bold text-foreground">
                          {proj.name}
                        </Text>

                        <Box
                          className={`px-3 py-1 rounded-full ${
                            proj.isActive
                              ? "bg-emerald-500/15 border border-emerald-500/30"
                              : "bg-red-500/10 border border-red-500/20"
                          }`}
                        >
                          <Text
                            className={`text-[11px] font-bold ${
                              proj.isActive
                                ? "text-emerald-500"
                                : "text-red-500"
                            }`}
                          >
                            ● {proj.isActive ? "ACTIVE" : "INACTIVE"}
                          </Text>
                        </Box>
                      </HStack>

                      <Text className="mt-1 text-sm text-muted-foreground">
                        {getLastActiveText(proj)}
                      </Text>
                    </VStack>
                  </HStack>

                  <Box className="bg-primary/10 px-3 py-2 rounded-xl">
                    <Text className="text-primary text-xs font-semibold">
                      Configure →
                    </Text>
                  </Box>
                </HStack>
              </TouchableOpacity>
            ))}
          </VStack>
        </ScrollView>
      )}
    </Box>
  );
}
