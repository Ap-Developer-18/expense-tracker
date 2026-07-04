// app/projects/[id].tsx (stub for now)
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";
import { useLocalSearchParams } from "expo-router";

export default function ProjectDetail() {
  const { id } = useLocalSearchParams();
  return (
    <Box className="flex-1 bg-background items-center justify-center">
      <Text className="text-muted-foreground text-sm">
        Project detail / assign rights (id: {id}) — migrate old logic here.
      </Text>
    </Box>
  );
}
