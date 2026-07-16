import { AuthProvider, useAuth } from "@/auth";
import { Box } from "@/components/ui/box";
import { GluestackUIProvider } from "@/components/ui/gluestack-ui-provider";
import { HStack } from "@/components/ui/hstack";
import { useThemeColor } from "@/lib/theme-colors";

import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
  useFonts,
} from "@expo-google-fonts/poppins";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Slot,
  useRootNavigationState,
  useRouter,
  useSegments,
} from "expo-router";
import Head from "expo-router/head";
import * as SplashScreen from "expo-splash-screen";
import LayoutDashboard from "lucide-react-native/icons/layout-dashboard";
import Menu from "lucide-react-native/icons/menu";
import { useEffect } from "react";
import { ActivityIndicator, TouchableOpacity, View } from "react-native";

import "../global.css";
SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

const PUBLIC_SCREENS = ["login", "register"];

function RootNavigation() {
  const { isAuthenticated, isLoading, role } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const rootNavigationState = useRootNavigationState();
  const primaryColor = useThemeColor("primary");
  const foregroundColor = useThemeColor("foreground");

  const currentPath = segments.join("/");
  const currentScreen = segments[segments.length - 1];

  const isOnPublicScreen =
    PUBLIC_SCREENS.includes(currentScreen as string) ||
    currentPath === "login" ||
    currentPath === "register";

  useEffect(() => {
    if (!rootNavigationState?.key || isLoading) return;

    if (isAuthenticated) {
      if (isOnPublicScreen || currentPath === "" || currentPath === "index") {
        setTimeout(() => {
          router.replace("/dashboard");
        }, 1);
      }
    } else {
      if (!isOnPublicScreen || currentPath === "" || currentPath === "index") {
        setTimeout(() => {
          router.replace("/login");
        }, 1);
      }
    }
  }, [
    rootNavigationState?.key,
    isLoading,
    isAuthenticated,
    isOnPublicScreen,
    currentPath,
    role,
  ]);

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator color={primaryColor} size="large" />
      </View>
    );
  }

  if (!isAuthenticated) {
    return <Slot />;
  }

  return (
    <Box role="main" className="flex-1 bg-background relative">
      <Head>
        <title>Expense Tracker Dashboard</title>
        <meta
          name="description"
          content="Manage your operations and tracking seamlessly."
        />
      </Head>

      <Box className="w-full bg-card border-b border-border px-6 pt-12 pb-4 mx-auto max-w-120 z-50">
        <HStack className="justify-between items-center">
          <HStack space="sm" className="items-center">
            <LayoutDashboard size={20} color={primaryColor} />
          </HStack>

          <TouchableOpacity className="p-1 bg-secondary rounded-lg">
            <Menu size={20} color={foregroundColor} />
          </TouchableOpacity>
        </HStack>
      </Box>

      <View className="flex-1 w-full px-6 mt-8 mx-auto max-w-120 bg-background">
        <Slot />
      </View>
    </Box>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <GluestackUIProvider mode="dark">
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <RootNavigation />
        </AuthProvider>
      </QueryClientProvider>
    </GluestackUIProvider>
  );
}
