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
import { Input, InputField, InputIcon, InputSlot } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { register as registerApi } from "@/server/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { Building2, Eye, EyeOff, Mail, Phone, User } from "lucide-react-native";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { KeyboardAvoidingView, Pressable, ScrollView } from "react-native";
import { z } from "zod";

const registerSchema = z.object({
  fullName: z.string().min(1, "Full name is required"),
  companyName: z.string().min(1, "Company name is required"),
  userName: z.string().min(1, "User name is required"),
  email: z.string().email("Enter a valid email"),
  phone: z.string().min(10, "Enter a valid phone number"),
  passcode: z.string().min(4, "Passcode must be at least 4 characters"),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterScreen() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPasscode, setShowPasscode] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      companyName: "",
      userName: "",
      email: "",
      phone: "",
      passcode: "",
    },
  });

  const mutation = useMutation({
    mutationFn: registerApi,
    onSuccess: () => {
      router.replace("/login");
    },
    onError: (err: any) => {
      setServerError(
        err?.response?.data?.message ||
          "Registration failed. Please try again.",
      );
    },
  });

  const onSubmit = (data: RegisterFormValues) => {
    setServerError(null);
    mutation.mutate(data);
  };

  return (
    <KeyboardAvoidingView className="flex-1 bg-background">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        className="px-4"
      >
        <VStack space="md" className="gap-y-4">
          <VStack space="xs" className="items-center">
            <Box className="w-10 h-10 rounded-2xl bg-primary/10 items-center justify-center mb-1">
              <Building2 size={20} color="rgb(var(--primary))" />
            </Box>
            <Heading className="text-xl font-bold text-foreground text-center">
              Create Your Organization
            </Heading>
            <Text className="text-xs text-muted-foreground text-center px-4">
              Set up your account — you can invite your team afterwards
            </Text>
          </VStack>

          <Box className="bg-card border border-border p-5 rounded-2xl shadow-sm">
            <VStack space="md" className="gap-y-3">
              <FormControl isInvalid={!!errors.fullName}>
                <FormControlLabel className="mb-1">
                  <FormControlLabelText className="text-xs font-medium text-muted-foreground">
                    Full Name
                  </FormControlLabelText>
                </FormControlLabel>
                <Controller
                  control={control}
                  name="fullName"
                  render={({ field: { onChange, value } }) => (
                    <Input className="h-auto bg-secondary text-foreground rounded-xl border border-border focus:border-primary">
                      <InputSlot className="pl-3">
                        <InputIcon
                          as={User}
                          className="text-muted-foreground"
                        />
                      </InputSlot>
                      <InputField
                        placeholder="name as per aadhar"
                        placeholderTextColor="rgb(var(--muted-foreground))"
                        value={value}
                        onChangeText={onChange}
                        className="p-2.5 pl-2 text-sm font-regular text-foreground"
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

              <FormControl isInvalid={!!errors.companyName}>
                <FormControlLabel className="mb-1">
                  <FormControlLabelText className="text-xs font-medium text-muted-foreground">
                    Company Name
                  </FormControlLabelText>
                </FormControlLabel>
                <Controller
                  control={control}
                  name="companyName"
                  render={({ field: { onChange, value } }) => (
                    <Input className="h-auto bg-secondary text-foreground rounded-xl border border-border focus:border-primary">
                      <InputSlot className="pl-3">
                        <InputIcon
                          as={Building2}
                          className="text-muted-foreground"
                        />
                      </InputSlot>
                      <InputField
                        placeholder="e.g. Punia Constructions Pvt Ltd"
                        placeholderTextColor="rgb(var(--muted-foreground))"
                        value={value}
                        onChangeText={onChange}
                        className="p-2.5 pl-2 text-sm font-regular text-foreground"
                      />
                    </Input>
                  )}
                />
                <FormControlError>
                  <FormControlErrorText>
                    {errors.companyName?.message}
                  </FormControlErrorText>
                </FormControlError>
              </FormControl>

              <FormControl isInvalid={!!errors.userName}>
                <FormControlLabel className="mb-1">
                  <FormControlLabelText className="text-xs font-medium text-muted-foreground">
                    User Name
                  </FormControlLabelText>
                </FormControlLabel>
                <Controller
                  control={control}
                  name="userName"
                  render={({ field: { onChange, value } }) => (
                    <Input className="h-auto bg-secondary text-foreground rounded-xl border border-border focus:border-primary">
                      <InputSlot className="pl-3">
                        <InputIcon
                          as={User}
                          className="text-muted-foreground"
                        />
                      </InputSlot>
                      <InputField
                        placeholder="e.g. aman.punia"
                        placeholderTextColor="rgb(var(--muted-foreground))"
                        value={value}
                        onChangeText={onChange}
                        autoCapitalize="none"
                        className="p-2.5 pl-2 text-sm font-regular text-foreground"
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

              <FormControl isInvalid={!!errors.email}>
                <FormControlLabel className="mb-1">
                  <FormControlLabelText className="text-xs font-medium text-muted-foreground">
                    Email
                  </FormControlLabelText>
                </FormControlLabel>
                <Controller
                  control={control}
                  name="email"
                  render={({ field: { onChange, value } }) => (
                    <Input className="h-auto bg-secondary text-foreground rounded-xl border border-border focus:border-primary">
                      <InputSlot className="pl-3">
                        <InputIcon
                          as={Mail}
                          className="text-muted-foreground"
                        />
                      </InputSlot>
                      <InputField
                        placeholder="you@example.com"
                        placeholderTextColor="rgb(var(--muted-foreground))"
                        value={value}
                        onChangeText={onChange}
                        autoCapitalize="none"
                        keyboardType="email-address"
                        className="p-2.5 pl-2 text-sm font-regular text-foreground"
                      />
                    </Input>
                  )}
                />
                <FormControlError>
                  <FormControlErrorText>
                    {errors.email?.message}
                  </FormControlErrorText>
                </FormControlError>
              </FormControl>

              <FormControl isInvalid={!!errors.phone}>
                <FormControlLabel className="mb-1">
                  <FormControlLabelText className="text-xs font-medium text-muted-foreground">
                    Phone Number
                  </FormControlLabelText>
                </FormControlLabel>
                <Controller
                  control={control}
                  name="phone"
                  render={({ field: { onChange, value } }) => (
                    <Input className="h-auto bg-secondary text-foreground rounded-xl border border-border focus:border-primary">
                      <InputSlot className="pl-3">
                        <InputIcon
                          as={Phone}
                          className="text-muted-foreground"
                        />
                      </InputSlot>
                      <InputField
                        placeholder="+91 98765 43210"
                        placeholderTextColor="rgb(var(--muted-foreground))"
                        value={value}
                        onChangeText={onChange}
                        keyboardType="phone-pad"
                        className="p-2.5 pl-2 text-sm font-regular text-foreground"
                      />
                    </Input>
                  )}
                />
                <FormControlError>
                  <FormControlErrorText>
                    {errors.phone?.message}
                  </FormControlErrorText>
                </FormControlError>
              </FormControl>

              <FormControl isInvalid={!!errors.passcode}>
                <FormControlLabel className="mb-1">
                  <FormControlLabelText className="text-xs font-medium text-muted-foreground">
                    Passcode
                  </FormControlLabelText>
                </FormControlLabel>
                <Controller
                  control={control}
                  name="passcode"
                  render={({ field: { onChange, value } }) => (
                    <Input className="h-auto bg-secondary text-foreground rounded-xl border border-border focus:border-primary flex-row items-center pr-3">
                      <InputField
                        secureTextEntry={!showPasscode}
                        placeholder="••••••••"
                        placeholderTextColor="rgb(var(--muted-foreground))"
                        value={value}
                        onChangeText={onChange}
                        className="p-2.5 px-3! text-sm font-regular text-foreground flex-1"
                      />
                      <Pressable onPress={() => setShowPasscode(!showPasscode)}>
                        {showPasscode ? (
                          <EyeOff
                            size={18}
                            color="rgb(var(--muted-foreground))"
                          />
                        ) : (
                          <Eye size={18} color="rgb(var(--muted-foreground))" />
                        )}
                      </Pressable>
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
                disabled={mutation.isPending}
              >
                <ButtonText>
                  {mutation.isPending
                    ? "Creating account..."
                    : "Create Organization"}
                </ButtonText>
              </Button>
            </VStack>
          </Box>

          <Pressable onPress={() => router.push("/login")}>
            <Text className="text-xs text-muted-foreground text-center">
              Already have credentials?{" "}
              <Text className="text-primary text-xs underline font-semibold">
                Login as team
              </Text>
            </Text>
          </Pressable>
        </VStack>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
