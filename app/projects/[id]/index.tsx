// app/projects/[id].tsx
import { Box } from "@/components/ui/box";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import {
  deleteProject,
  getProjectById,
  updateProject,
} from "@/server/projects";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, MapPin, Pencil, Trash2 } from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  TextInput,
  TouchableOpacity,
} from "react-native";

export default function ProjectDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");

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

  if (isLoading) {
    return (
      <Box className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator color="rgb(var(--primary))" />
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
          <ArrowLeft size={16} color="rgb(var(--foreground))" />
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
            <MapPin size={14} color="rgb(var(--muted-foreground))" />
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
            <Pencil size={16} color="rgb(var(--foreground))" />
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

      {/* Edit Modal */}
      <Modal visible={editOpen} animationType="slide" transparent>
        <Box className="flex-1 justify-end bg-black/40">
          <Box className="bg-background rounded-t-3xl p-5">
            <Heading className="text-base font-bold mb-4">Edit Project</Heading>

            <Text className="text-xs text-muted-foreground mb-1">Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              className="border border-border rounded-xl p-3 mb-3 text-foreground"
            />

            <Text className="text-xs text-muted-foreground mb-1">Location</Text>
            <TextInput
              value={location}
              onChangeText={setLocation}
              className="border border-border rounded-xl p-3 mb-4 text-foreground"
            />

            <HStack className="gap-x-2">
              <TouchableOpacity
                onPress={() => setEditOpen(false)}
                className="flex-1 py-3 rounded-xl items-center border border-border"
              >
                <Text className="text-sm font-semibold">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => updateMutation.mutate({ name, location })}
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

      {/* Delete Confirm Modal */}
      <Modal visible={deleteConfirmOpen} animationType="fade" transparent>
        <Box className="flex-1 items-center justify-center bg-black/40 px-6">
          <Box className="bg-background rounded-2xl p-5 w-full max-w-sm">
            <Heading className="text-base font-bold mb-2">
              Delete Project
            </Heading>
            <Text className="text-sm text-muted-foreground mb-5">
              Kya aap sure hain? Ye action wapas nahi ho sakta.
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
