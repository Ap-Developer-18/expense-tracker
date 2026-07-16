import NoDataIllustration from "@/assets/no-data.svg";
import { Box } from "@/components/ui/box";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { useThemeColor } from "@/lib/theme-colors";
import { useRouter } from "expo-router";
import { ArrowLeft, LucideIcon, Plus } from "lucide-react-native";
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
  basePath: string;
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

  const primaryColor = useThemeColor("primary");
  const foregroundColor = useThemeColor("foreground");
  const primaryForeground = useThemeColor("primaryForeground");
  const mutedForegroundColor = useThemeColor("mutedForeground");

  return (
    <Box className="flex-1 bg-background">
      <HStack className="items-center justify-between gap-x-3 mb-6 border-b border-border pb-4">
        <HStack className="items-center gap-x-3">
          <TouchableOpacity
            onPress={() => router.replace("/dashboard")}
            className="p-2 bg-secondary rounded-xl border border-border"
          >
            <ArrowLeft size={16} color={foregroundColor} />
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

        {hasData && (
          <TouchableOpacity
            onPress={() => router.push(`${basePath}/create` as any)}
            className="size-10 bg-primary rounded-xl items-center justify-center shadow-sm active:opacity-90"
          >
            <Plus size={20} color={primaryForeground} />
          </TouchableOpacity>
        )}
      </HStack>

      {!hasData ? (
        <Box className="flex-1 justify-center items-center px-8">
          <VStack space="xs" className="items-center gap-y-4">
            <NoDataIllustration width={280} height={220} />
            <VStack space="xs" className="items-center gap-y-1">
              <Text className="text-base font-semibold text-foreground">
                No {title} Found
              </Text>
              <Text className="text-sm text-muted-foreground text-center max-w-xs leading-5">
                There are currently no active {title.toLowerCase()} mapped to
                the infrastructure core.
              </Text>
            </VStack>

            <TouchableOpacity
              onPress={() => router.push(`${basePath}/create` as any)}
              className="flex-row items-center gap-x-2 bg-primary px-5 py-3 rounded-xl shadow-sm active:opacity-90 mt-2"
            >
              <Plus size={18} color={primaryForeground} />
              <Text className="text-sm font-semibold text-primary-foreground">
                Create {title}
              </Text>
            </TouchableOpacity>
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
                    <Icon size={18} color={primaryColor} />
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
