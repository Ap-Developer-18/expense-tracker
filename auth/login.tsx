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
import { Heading } from "@/components/ui/heading";
import { Input, InputField } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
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

  return (
    <Box className="flex-1 bg-background justify-center">
      <VStack space="xl" className="gap-y-6">
        <VStack space="xs" className="items-center mb-2">
          <Heading className="text-2xl font-bold text-foreground">
            Welcome Back
          </Heading>
          <Text className="text-sm text-muted-foreground">
            Sign in to continue
          </Text>
        </VStack>

        <Box className="bg-card border border-border p-6 rounded-2xl shadow-sm">
          <VStack space="xl" className="gap-y-5">
            <FormControl isInvalid={!!errors.userName}>
              <FormControlLabel className="mb-1.5">
                <FormControlLabelText className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  User Name
                </FormControlLabelText>
              </FormControlLabel>
              <Controller
                control={control}
                name="userName"
                render={({ field: { onChange, value } }) => (
                  <Input className="h-auto bg-secondary text-foreground rounded-xl border border-border focus:border-primary">
                    <InputField
                      placeholder="superadmin"
                      placeholderTextColor="rgb(var(--muted-foreground))"
                      value={value}
                      onChangeText={onChange}
                      autoCapitalize="none"
                      className="p-3.5 text-sm font-regular text-foreground"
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
                <FormControlLabelText className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Passcode
                </FormControlLabelText>
              </FormControlLabel>
              <Controller
                control={control}
                name="passcode"
                render={({ field: { onChange, value } }) => (
                  <Input className="h-auto bg-secondary text-foreground rounded-xl border border-border focus:border-primary">
                    <InputField
                      secureTextEntry
                      placeholder="••••••••"
                      placeholderTextColor="rgb(var(--muted-foreground))"
                      value={value}
                      onChangeText={onChange}
                      className="p-3.5 text-sm font-regular text-foreground"
                    />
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
            >
              <ButtonText>
                {isSubmitting ? "Signing in..." : "Login"}
              </ButtonText>
            </Button>
          </VStack>
        </Box>
      </VStack>
    </Box>
  );
}
