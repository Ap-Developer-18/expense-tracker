import { Box } from "@/components/ui/box";
import { Button, ButtonText } from "@/components/ui/button";
import {
  FormControl,
  FormControlError,
  FormControlErrorText,
  FormControlLabel,
  FormControlLabelText,
} from "@/components/ui/form-control";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Input, InputField, InputIcon, InputSlot } from "@/components/ui/input";
import { VStack } from "@/components/ui/vstack";
import { createProject } from "@/server/projects";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { FolderKanban, MapPin, X } from "lucide-react-native";
import { Controller, useForm } from "react-hook-form";
import { TouchableOpacity } from "react-native";
import { z } from "zod";

const projectSchema = z.object({
  fullName: z.string().min(1, "Project name is required"),
  location: z.string().min(1, "Location is required"),
});

type ProjectFormValues = z.infer<typeof projectSchema>;

export default function CreateProject() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: { fullName: "", location: "" },
  });

  const { mutate, isPending } = useMutation({
    mutationFn: createProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      router.back();
    },
    onError: (error) => {
      console.log("Create project failed", error);
    },
  });

  const onSubmit = (data: ProjectFormValues) => {
    mutate(data);
  };

  return (
    <Box className="flex-1 bg-background">
      <HStack className="items-center justify-between mb-6 border-b border-border pb-4">
        <Heading className="text-xl font-bold text-foreground">
          Create Project
        </Heading>
        <TouchableOpacity
          onPress={() => router.back()}
          className="p-2 bg-secondary rounded-xl border border-border"
        >
          <X size={16} color="rgb(var(--foreground))" />
        </TouchableOpacity>
      </HStack>

      <Box className="bg-card border border-border p-6 rounded-2xl shadow-sm">
        <VStack space="xl" className="gap-y-5">
          <FormControl isInvalid={!!errors.fullName}>
            <FormControlLabel className="mb-1.5">
              <FormControlLabelText className="text-sm text-muted-foreground">
                Name of Project
              </FormControlLabelText>
            </FormControlLabel>
            <Controller
              control={control}
              name="fullName"
              render={({ field: { onChange, value } }) => (
                <Input className="h-auto bg-secondary text-foreground rounded-xl border border-border focus:border-primary">
                  <InputSlot>
                    <InputIcon
                      as={FolderKanban}
                      className="text-muted-foreground"
                    />
                  </InputSlot>
                  <InputField
                    placeholder="Enter project blueprint title..."
                    placeholderTextColor="rgb(var(--muted-foreground))"
                    value={value}
                    onChangeText={onChange}
                    className="pl-0! p-3 text-sm font-regular text-foreground"
                  />
                </Input>
              )}
            />
            <FormControlError>
              <FormControlErrorText>
                {errors.fullName?.message}
              </FormControlErrorText>
            </FormControlError>
          </FormControl>

          <FormControl isInvalid={!!errors.location}>
            <FormControlLabel className="mb-1.5">
              <FormControlLabelText className="text-sm text-muted-foreground">
                Location
              </FormControlLabelText>
            </FormControlLabel>
            <Controller
              control={control}
              name="location"
              render={({ field: { onChange, value } }) => (
                <Input className="h-auto bg-secondary text-foreground rounded-xl border border-border focus:border-primary">
                  <InputSlot>
                    <InputIcon as={MapPin} className="text-muted-foreground" />
                  </InputSlot>
                  <InputField
                    placeholder="Specify target location coordinates..."
                    placeholderTextColor="rgb(var(--muted-foreground))"
                    value={value}
                    onChangeText={onChange}
                    className="pl-0! p-3 text-sm font-regular text-foreground"
                  />
                </Input>
              )}
            />
            <FormControlError>
              <FormControlErrorText>
                {errors.location?.message}
              </FormControlErrorText>
            </FormControlError>
          </FormControl>

          <Button
            onPress={handleSubmit(onSubmit)}
            disabled={isPending}
            className="bg-primary py-4 rounded-xl mt-4 items-center justify-center h-auto shadow-sm"
          >
            <ButtonText>
              {isPending ? "Saving..." : "Save Asset Data"}
            </ButtonText>
          </Button>
        </VStack>
      </Box>
    </Box>
  );
}
