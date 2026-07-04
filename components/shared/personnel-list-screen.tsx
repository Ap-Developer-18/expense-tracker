// components/shared/personnel-list-screen.tsx
import { Box } from "@/components/ui/box";
import { Button, ButtonText } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { useRouter } from "expo-router";
import { AlertCircle, ArrowLeft, LucideIcon, Plus } from "lucide-react-native";
import { ScrollView, TouchableOpacity } from "react-native";

export interface PersonnelRecord {
  id: string;
  name: string;
  username: string;
  date: string;
}

interface PersonnelListScreenProps {
  title: string;
  description: string;
  icon: LucideIcon;
  basePath: string; // e.g. "/office-admins"
  data: PersonnelRecord[];
}

export function PersonnelListScreen({
  title,
  description,
  icon: Icon,
  basePath,
  data,
}: PersonnelListScreenProps) {
  const router = useRouter();
  const hasData = data.length > 0;

  return (
    <Box className="flex-1 bg-background">
      <HStack className="items-center justify-between gap-x-3 mb-6 border-b border-border pb-4">
        <HStack className="items-center gap-x-3">
          <TouchableOpacity
            onPress={() => router.replace("/dashboard")}
            className="p-2 bg-secondary rounded-xl border border-border"
          >
            <ArrowLeft size={16} color="rgb(var(--foreground))" />
          </TouchableOpacity>
          <VStack>
            <Heading className="text-xl font-bold text-foreground">
              {title}
            </Heading>
            <Text className="text-xs text-muted-foreground font-medium">
              {description}
            </Text>
          </VStack>
        </HStack>

        <TouchableOpacity
          onPress={() => router.push(`${basePath}/create` as any)}
          className="size-10 bg-primary rounded-xl items-center justify-center shadow-sm active:opacity-90"
        >
          <Plus size={20} className="text-secondary" />
        </TouchableOpacity>
      </HStack>

      {!hasData ? (
        <Box className="flex-1 justify-center items-center px-4 py-16">
          <VStack space="lg" className="items-center gap-y-5 w-full">
            <Box className="w-16 h-16 bg-destructive/10 rounded-2xl items-center justify-center border border-destructive/20">
              <AlertCircle size={28} color="rgb(var(--destructive))" />
            </Box>
            <VStack space="xs" className="items-center gap-y-1">
              <Heading
                size="md"
                className="text-foreground font-bold text-center"
              >
                No Personnel Found
              </Heading>
              <Text className="text-sm text-muted-foreground text-center font-regular max-w-xs leading-5">
                There are currently no active {title.toLowerCase()} mapped to
                the infrastructure core.
              </Text>
            </VStack>

            <Button onPress={() => router.push(`${basePath}/create` as any)}>
              <Plus size={16} color="black" />
              <ButtonText>Create {title}</ButtonText>
            </Button>
          </VStack>
        </Box>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          <VStack space="md" className="gap-y-3">
            {data.map((person) => (
              <TouchableOpacity
                key={person.id}
                onPress={() => router.push(`${basePath}/${person.id}` as any)}
                className="bg-card border border-border p-4 rounded-2xl flex-row justify-between items-center shadow-sm"
              >
                <HStack space="md" className="items-center gap-x-3">
                  <Box className="w-10 h-10 bg-secondary rounded-xl items-center justify-center border border-border">
                    <Icon size={18} color="rgb(var(--primary))" />
                  </Box>
                  <VStack space="xs" className="gap-y-0.5">
                    <Heading
                      size="sm"
                      className="text-foreground font-semibold"
                    >
                      {person.name}
                    </Heading>
                    <Text className="text-xs text-muted-foreground font-medium">
                      @{person.username}
                    </Text>
                  </VStack>
                </HStack>
                <Box className="bg-secondary px-3 py-1 rounded-lg border border-border">
                  <Text className="text-[10px] text-muted-foreground font-medium">
                    {person.date}
                  </Text>
                </Box>
              </TouchableOpacity>
            ))}
          </VStack>
        </ScrollView>
      )}
    </Box>
  );
}
