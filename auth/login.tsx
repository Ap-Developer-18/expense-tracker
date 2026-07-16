import { useAuth } from "@/auth";
import { Box } from "@/components/ui/box";
import { Button, ButtonText } from "@/components/ui/button";
import {
  FormControl,
  FormControlError,
  FormControlErrorText,
  FormControlLabel,
  FormControlLabelText,
} from "@/components/ui/form-control";
import { Input, InputField, InputIcon, InputSlot } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { useThemeColor } from "@/lib/theme-colors";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { Eye, EyeOff, Lock, User } from "lucide-react-native";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Pressable } from "react-native";
import { z } from "zod";

const loginSchema = z.object({
  userName: z.string().min(1, "User name is required"),
  passcode: z.string().min(4, "Passcode must be at least 4 characters"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPasscode, setShowPasscode] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { userName: "", passcode: "" },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setServerError(null);
    setIsSubmitting(true);
    try {
      await login(data);
      router.replace("/dashboard");
    } catch (err: any) {
      setServerError(
        err?.response?.data?.message || "Invalid username or passcode",
      );
    } finally {
      setIsSubmitting(false);
    }
  };
  const forground = useThemeColor("foreground");

  return (
    <Box className="flex-1 bg-background justify-center px-4">
      <VStack space="xl" className="gap-y-2">
        <VStack space="xs" className="items-center mb-2">
          <Text className="text-3xl text-nowrap font-semibold text-foreground tracking-tight">
            Welcome Back
          </Text>
          <Text className="text-sm font-regular text-muted-foreground">
            Sign in to continue to your account
          </Text>
        </VStack>

        <Box className="bg-card border border-border p-6 rounded-2xl shadow-md">
          <VStack space="xl" className="gap-y-5">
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
                  <Input className="h-auto bg-secondary text-foreground rounded-xl border border-border focus:border-primary">
                    <InputSlot>
                      <InputIcon as={User} color={forground} />
                    </InputSlot>
                    <InputField
                      placeholder="superadmin"
                      placeholderTextColor="rgb(var(--muted-foreground))"
                      value={value}
                      onChangeText={onChange}
                      autoCapitalize="none"
                      autoCorrect={false}
                      autoComplete="username"
                      className="p-3.5 pl-0 text-sm font-regular text-foreground"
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
                  Passcode
                </FormControlLabelText>
              </FormControlLabel>
              <Controller
                control={control}
                name="passcode"
                render={({ field: { onChange, value } }) => (
                  <Input className="h-auto bg-secondary text-foreground rounded-xl border border-border focus:border-primary">
                    <InputSlot>
                      <InputIcon as={Lock} color={forground} />
                    </InputSlot>
                    <InputField
                      secureTextEntry={!showPasscode}
                      placeholder="••••••••"
                      placeholderTextColor="rgb(var(--muted-foreground))"
                      value={value}
                      onChangeText={onChange}
                      autoCapitalize="none"
                      autoCorrect={false}
                      autoComplete="password"
                      className="p-3.5 pl-0 text-sm font-regular text-foreground"
                    />
                    <InputSlot
                      className="pr-3.5"
                      onPress={() => setShowPasscode((prev) => !prev)}
                    >
                      <InputIcon
                        as={showPasscode ? EyeOff : Eye}
                        className={forground}
                      />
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

            {serverError && (
              <Text className="text-xs text-red-500 text-center">
                {serverError}
              </Text>
            )}

            <Button
              variant="default"
              size="lg"
              onPress={handleSubmit(onSubmit)}
              disabled={isSubmitting}
              className="rounded-xl"
            >
              <ButtonText className="font-semibold">
                {isSubmitting ? "Signing in..." : "Login"}
              </ButtonText>
            </Button>
          </VStack>
        </Box>

        <Pressable onPress={() => router.push("/register")}>
          <Text className="text-xs text-muted-foreground text-center mt-1">
            Don&apos;t have an account?{" "}
            <Text className="text-primary text-xs underline font-semibold">
              Create your organization
            </Text>
          </Text>
        </Pressable>
      </VStack>
    </Box>
  );
}
