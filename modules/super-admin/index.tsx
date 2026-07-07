import { useAuth } from "@/auth";
import { Box } from "@/components/ui/box";
import { Card } from "@/components/ui/card";
import { Heading } from "@/components/ui/heading";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { Href, useRouter } from "expo-router";
import {
  Briefcase,
  Layers,
  LucideIcon,
  UserCheck,
  Users,
} from "lucide-react-native";
import { Pressable, ScrollView, View } from "react-native";

type Card = {
  name: string;
  path: Href;
  icon: LucideIcon;
  desc: string;
};

const systemCards: Card[] = [
  {
    name: "Projects",
    path: "/projects",
    icon: Briefcase,
    desc: "All projects here with proper details",
  },
  {
    name: "Office Managers",
    path: "/office-admins",
    icon: UserCheck,
    desc: "Check the details",
  },
  {
    name: "Account Managers",
    path: "/account-managers",
    icon: Users,
    desc: "Manage all the account details",
  },
  {
    name: "Field Managers",
    path: "/field-managers",
    icon: Layers,
    desc: "Handle the things on ground level",
  },
];

export default function SuperAdminDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  return (
    <ScrollView showsVerticalScrollIndicator={false} className="flex-1 pb-6">
      <VStack space="xs" className="mb-6">
        <Heading className="text-2xl text-center font-semibold">
          Welcome {user?.fullName || "Not Found"}
        </Heading>

        <Text className="text-sm text-center text-muted-foreground">
          Global Organization Architecture Hub
        </Text>
      </VStack>

      <View className="flex-row flex-wrap justify-between">
        {systemCards.map((card) => {
          const Icon = card.icon;
          return (
            <Pressable
              key={card.name}
              onPress={() => router.push(card.path)}
              className="w-[48%] mb-4"
            >
              {({ pressed }) => (
                <Card
                  className={`rounded-4xl h-full border-border shadow-none gap-1 px-5 py-6 items-center ${
                    pressed ? "opacity-80 scale-95" : ""
                  }`}
                >
                  <Box className="size-12 rounded-2xl bg-primary/10 items-center justify-center mb-3">
                    <Icon size={20} color="rgb(var(--primary))" />
                  </Box>
                  <Heading size="sm" className="text-center mb-1">
                    {card.name}
                  </Heading>

                  <Text className="text-center text-xs text-muted-foreground leading-5">
                    {card.desc}
                  </Text>
                </Card>
              )}
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}
