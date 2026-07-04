// app/office-admins/[id].tsx
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";
import { useLocalSearchParams } from "expo-router";

export default function OfficeAdminDetail() {
  const { id } = useLocalSearchParams();
  return (
    <Box className="flex-1 bg-background items-center justify-center">
      <Text className="text-muted-foreground text-sm">
        Office Admin detail (id: {id}) — coming soon.
      </Text>
    </Box>
  );
}
