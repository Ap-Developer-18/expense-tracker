import { AuthProvider, useAuth } from "@/auth";
import { Box } from "@/components/ui/box";
import { GluestackUIProvider } from "@/components/ui/gluestack-ui-provider";
import { HStack } from "@/components/ui/hstack";

import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
  useFonts,
} from "@expo-google-fonts/poppins";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Slot, useRouter, useSegments } from "expo-router";
import { LayoutDashboard, Menu } from "lucide-react-native";
import { useEffect } from "react";
import { ActivityIndicator, TouchableOpacity, View } from "react-native";

import "../global.css";

const queryClient = new QueryClient();

function RootNavigation() {
  const { isAuthenticated, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const currentScreen = segments[segments.length - 1];

    if (isAuthenticated) {
      if (currentScreen === "login" || currentScreen === "register") {
        router.replace("/dashboard");
      }
      return;
    }

    if (currentScreen !== "login" && currentScreen !== "register") {
      router.replace("/register");
    }
  }, [isAuthenticated, isLoading, segments]);

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator color="rgb(var(--primary))" />
      </View>
    );
  }

  return (
    <Box className="flex-1 bg-background relative">
      <Box className="w-full bg-card border-b border-border px-6 py-4 mx-auto max-w-120 z-50">
        <HStack className="justify-between items-center">
          <HStack space="sm" className="items-center">
            <LayoutDashboard size={20} color="rgb(var(--primary))" />
          </HStack>

          <TouchableOpacity className="p-1 bg-secondary rounded-lg">
            <Menu size={20} color="rgb(var(--foreground))" />
          </TouchableOpacity>
        </HStack>
      </Box>

      <View className="flex-1 w-full px-6 pb-28 mt-8 mx-auto max-w-120">
        <Slot />
      </View>
    </Box>
  );
}

export default function RootLayout() {
  const [loaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  if (!loaded) return null;

  return (
    <GluestackUIProvider mode="light">
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <RootNavigation />
        </AuthProvider>
      </QueryClientProvider>
    </GluestackUIProvider>
  );
}
