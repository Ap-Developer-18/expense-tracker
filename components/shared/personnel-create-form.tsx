import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { AtSign, Eye, EyeOff, Lock, User, X } from "lucide-react-native";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { TouchableOpacity } from "react-native";
import { z } from "zod";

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
import { Input, InputField, InputSlot } from "@/components/ui/input";
import { VStack } from "@/components/ui/vstack";
import { useThemeColor } from "@/lib/theme-colors";

const personnelSchema = z.object({
  fullName: z.string().min(1, "Full name is required"),
  userName: z.string().min(1, "User name is required"),
  passcode: z.string().min(4, "Passcode must be at least 4 characters"),
});

export type PersonnelFormValues = z.infer<typeof personnelSchema>;

interface PersonnelCreateFormProps {
  title: string;
  isLoading?: boolean;
  onCreate: (data: PersonnelFormValues) => Promise<void>;
}

export function PersonnelCreateForm({
  title,
  onCreate,
}: PersonnelCreateFormProps) {
  const router = useRouter();
  const [showPasscode, setShowPasscode] = useState(false);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PersonnelFormValues>({
    resolver: zodResolver(personnelSchema),
    defaultValues: { fullName: "", userName: "", passcode: "" },
  });

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("mutedForeground");

  const onSubmit = async (data: PersonnelFormValues) => {
    await onCreate(data);
    router.back();
  };

  return (
    <Box className="flex-1 bg-background">
      <HStack className="items-center justify-between mb-6 border-b border-border pb-4">
        <Heading className="text-xl font-bold text-foreground">
          Create {title}
        </Heading>
        <TouchableOpacity
          onPress={() => router.push("/office-admin")}
          className="p-2 bg-secondary rounded-xl border border-border"
        >
          <X size={16} color={foreground} />
        </TouchableOpacity>
      </HStack>

      <Box className="bg-card border border-border p-6 rounded-2xl shadow-sm">
        <VStack space="xl" className="gap-y-5">
          <FormControl isInvalid={!!errors.fullName}>
            <FormControlLabel className="mb-1.5">
              <FormControlLabelText className="text-sm text-muted-foreground">
                Full Name
              </FormControlLabelText>
            </FormControlLabel>
            <Controller
              control={control}
              name="fullName"
              render={({ field: { onChange, value } }) => (
                <Input className="bg-secondary text-foreground rounded-xl border border-border focus:border-primary items-center pl-3.5">
                  <User size={16} color={mutedForeground} />
                  <InputField
                    placeholder="Enter name credentials..."
                    placeholderTextColor={mutedForeground}
                    value={value}
                    onChangeText={onChange}
                    className="p-3.5 text-sm font-regular text-foreground flex-1"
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

          <FormControl isInvalid={!!errors.userName}>
            <FormControlLabel className="mb-1.5">
              <FormControlLabelText className="text-sm text-muted-foreground">
                User Name
              </FormControlLabelText>
            </FormControlLabel>
            <Controller
              control={control}
              name="userName"
              render={({ field: { onChange, value } }) => (
                <Input className="bg-secondary text-foreground rounded-xl border border-border focus:border-primary items-center pl-3.5">
                  <AtSign size={16} color={mutedForeground} />
                  <InputField
                    placeholder="Define account string handler..."
                    placeholderTextColor={mutedForeground}
                    value={value}
                    onChangeText={onChange}
                    className="p-3.5 text-sm font-regular text-foreground flex-1"
                  />
                </Input>
              )}
            />
            <FormControlError>
              <FormControlErrorText>
                {errors.userName?.message}
              </FormControlErrorText>
            </FormControlError>
          </FormControl>

          <FormControl isInvalid={!!errors.passcode}>
            <FormControlLabel className="mb-1.5">
              <FormControlLabelText className="text-sm text-muted-foreground">
                Pass code
              </FormControlLabelText>
            </FormControlLabel>
            <Controller
              control={control}
              name="passcode"
              render={({ field: { onChange, value } }) => (
                <Input className="bg-secondary text-foreground rounded-xl border border-border focus:border-primary items-center pl-3.5">
                  <Lock size={16} color={mutedForeground} />
                  <InputField
                    secureTextEntry={!showPasscode}
                    placeholder="••••••••"
                    placeholderTextColor={mutedForeground}
                    value={value}
                    onChangeText={onChange}
                    className="p-3.5 text-sm font-regular text-foreground flex-1"
                  />
                  <InputSlot
                    className="pr-3.5"
                    onPress={() => setShowPasscode((prev) => !prev)}
                  >
                    {showPasscode ? (
                      <EyeOff size={16} color={mutedForeground} />
                    ) : (
                      <Eye size={16} color={mutedForeground} />
                    )}
                  </InputSlot>
                </Input>
              )}
            />
            <FormControlError>
              <FormControlErrorText>
                {errors.passcode?.message}
              </FormControlErrorText>
            </FormControlError>
          </FormControl>
          <Button
            variant="default"
            size="lg"
            className="rounded-xl mt-2"
            onPress={() => {
              console.log("BUTTON CLICKED");
              handleSubmit(onSubmit)();
            }}
            disabled={isSubmitting}
          >
            <ButtonText className="text-primary-foreground font-semibold">
              {isSubmitting ? "Saving..." : "Save Asset Data"}
            </ButtonText>
          </Button>
        </VStack>
      </Box>
    </Box>
  );
}
