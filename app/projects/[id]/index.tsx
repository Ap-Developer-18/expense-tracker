import { Box } from "@/components/ui/box";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { useThemeColor } from "@/lib/theme-colors";
import {
  deleteProject,
  getProjectById,
  updateProject,
} from "@/server/projects";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BlurView } from "expo-blur";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, MapPin, Pencil, Trash2 } from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  TextInput,
  TouchableOpacity,
  useColorScheme,
} from "react-native";

export default function ProjectDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const scheme = useColorScheme();

  const {
    data: project,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["project", id],
    queryFn: () => getProjectById(id),
  });

  const updateMutation = useMutation({
    mutationFn: (data: { name?: string; location?: string }) =>
      updateProject(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project", id] });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      setEditOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteProject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      router.replace("/projects");
    },
  });

  const openEdit = () => {
    if (!project) return;
    setName(project.name);
    setLocation(project.location);
    setEditOpen(true);
  };

  const primary = useThemeColor("primary");
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("mutedForeground");

  if (isLoading) {
    return (
      <Box className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator color={primary} />
      </Box>
    );
  }

  if (isError || !project) {
    return (
      <Box className="flex-1 items-center justify-center bg-background px-6">
        <Text className="text-sm text-muted-foreground text-center">
          Project not found
        </Text>
      </Box>
    );
  }

  return (
    <Box className="flex-1 bg-background">
      <HStack className="items-center gap-x-3 mb-6 border-b border-border pb-4">
        <TouchableOpacity
          onPress={() => router.replace("/projects")}
          className="p-2 bg-secondary rounded-xl border border-border"
        >
          <ArrowLeft size={16} color={foreground} />
        </TouchableOpacity>
        <Heading className="text-lg font-bold text-foreground">
          Project Details
        </Heading>
      </HStack>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Box className="bg-card border border-border rounded-2xl p-5 mb-4">
          <HStack className="items-center justify-between mb-3">
            <Heading className="text-xl font-bold text-foreground">
              {project.name}
            </Heading>
            <Box
              className={`px-2 py-1 rounded-md ${
                project.isActive ? "bg-primary/10" : "bg-muted"
              }`}
            >
              <Text
                className={`text-[10px] font-bold uppercase ${
                  project.isActive ? "text-primary" : "text-muted-foreground"
                }`}
              >
                {project.isActive ? "Active" : "Inactive"}
              </Text>
            </Box>
          </HStack>

          <HStack className="items-center gap-x-1 mb-1">
            <MapPin size={14} color={mutedForeground} />
            <Text className="text-sm text-muted-foreground">
              {project.location}
            </Text>
          </HStack>

          <Text className="text-xs text-muted-foreground mt-2">
            Created: {new Date(project.createdAt).toLocaleDateString()}
          </Text>
          <Text className="text-xs text-muted-foreground">
            Last updated: {new Date(project.updatedAt).toLocaleDateString()}
          </Text>
        </Box>

        <VStack space="sm" className="gap-y-2.5">
          <TouchableOpacity
            onPress={openEdit}
            className="w-full flex-row items-center justify-center gap-x-2 py-3.5 rounded-xl border border-border bg-card"
          >
            <Pencil size={16} color={foreground} />
            <Text className="text-sm font-semibold text-foreground">
              Edit Details
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setDeleteConfirmOpen(true)}
            className="w-full flex-row items-center justify-center gap-x-2 py-3.5 rounded-xl bg-destructive/10"
          >
            <Trash2 size={16} color="rgb(var(--destructive))" />
            <Text className="text-sm font-semibold text-destructive">
              Delete Project
            </Text>
          </TouchableOpacity>
        </VStack>
      </ScrollView>

      <Modal
        visible={editOpen}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setEditOpen(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setEditOpen(false)}
          className="flex-1 justify-end"
        >
          <BlurView
            intensity={100}
            tint={scheme === "dark" ? "dark" : "light"}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
            }}
          />
          <Box className="absolute inset-0 bg-black/50" />

          <TouchableOpacity
            activeOpacity={1}
            onPress={() => {}}
            className="bg-background rounded-t-[30px] px-6 pt-4 pb-8 border-t border-border"
          >
            <Box className="w-12 h-1.5 rounded-full bg-border self-center mb-6" />

            <Heading className="text-xl font-bold text-foreground mb-6">
              Edit Project
            </Heading>

            <Text className="text-sm text-muted-foreground mb-2">
              Project Name
            </Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Enter project name"
              placeholderTextColor={mutedForeground}
              className="bg-card border border-border rounded-xl py-3 text-foreground mb-5"
              style={{ paddingHorizontal: 16 }}
            />

            <Text className="text-sm text-muted-foreground mb-2">Location</Text>
            <TextInput
              value={location}
              onChangeText={setLocation}
              placeholder="Enter location"
              placeholderTextColor={mutedForeground}
              className="bg-card border border-border rounded-xl py-3 text-foreground mb-8"
              style={{ paddingHorizontal: 16 }}
            />

            <HStack className="gap-x-3">
              <TouchableOpacity
                onPress={() => setEditOpen(false)}
                className="flex-1 border border-border rounded-xl py-4 items-center"
              >
                <Text className="text-foreground font-semibold">Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => updateMutation.mutate({ name, location })}
                disabled={updateMutation.isPending}
                className="flex-1 bg-primary rounded-xl py-4 items-center"
              >
                <Text className="text-primary-foreground font-semibold">
                  {updateMutation.isPending ? "Saving..." : "Save Changes"}
                </Text>
              </TouchableOpacity>
            </HStack>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal visible={deleteConfirmOpen} transparent animationType="fade">
        <BlurView
          intensity={100}
          tint={scheme === "dark" ? "dark" : "light"}
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            paddingHorizontal: 24,
          }}
        >
          <Box className="absolute inset-0 bg-black/80" />
          <Box className="w-full max-w-sm rounded-3xl bg-card border border-border p-6">
            <Heading className="text-lg font-bold text-foreground mb-2">
              Delete Project
            </Heading>

            <Text className="text-sm text-muted-foreground leading-6 mb-6">
              Are you sure you want to delete this project?
              {"\n"}
              This action cannot be undone.
            </Text>

            <HStack className="gap-x-3">
              <TouchableOpacity
                onPress={() => setDeleteConfirmOpen(false)}
                className="flex-1 h-12 rounded-xl border border-border items-center justify-center bg-card"
              >
                <Text className="font-semibold text-foreground">Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  setDeleteConfirmOpen(false);
                  deleteMutation.mutate();
                }}
                disabled={deleteMutation.isPending}
                className="flex-1 h-12 rounded-xl bg-destructive items-center justify-center"
              >
                <Text className="font-semibold text-white">
                  {deleteMutation.isPending ? "Deleting..." : "Delete"}
                </Text>
              </TouchableOpacity>
            </HStack>
          </Box>
        </BlurView>
      </Modal>
    </Box>
  );
}
