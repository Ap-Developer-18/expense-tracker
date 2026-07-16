// modules/field-manager/incoming-transfers.tsx
import { Box } from "@/components/ui/box";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { useThemeColor } from "@/lib/theme-colors";
import { getIncomingTransfers, respondToTransfer } from "@/server/expense";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { ArrowLeft, Check } from "lucide-react-native";
import { ActivityIndicator, ScrollView, TouchableOpacity } from "react-native";

function transferStatusColor(status: string) {
  if (status === "ACCEPTED") return "text-emerald-500 bg-secondary";
  if (status === "REJECTED") return "text-red-500 bg-secondary";
  return "text-amber-500 bg-secondary";
}

export default function IncomingTransfersScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: transfers, isLoading } = useQuery({
    queryKey: ["incoming-transfers"],
    queryFn: () => getIncomingTransfers(),
  });

  const respond = useMutation({
    mutationFn: ({ id, accept }: { id: string; accept: boolean }) =>
      respondToTransfer(id, { accept }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["incoming-transfers"] });
      queryClient.invalidateQueries({ queryKey: ["my-expenses"] });
    },
  });

  const pending = (transfers || []).filter(
    (t: any) => t.transferStatus === "PENDING",
  );
  const resolved = (transfers || []).filter(
    (t: any) => t.transferStatus !== "PENDING",
  );

  const foreground = useThemeColor("foreground");

  return (
    <Box className="flex-1 bg-background">
      <HStack className="items-center gap-x-3 mb-5 border-b border-border pb-4 pt-2">
        <TouchableOpacity
          onPress={() => router.back()}
          className="p-2 bg-card rounded-xl border border-border shadow-sm"
        >
          <ArrowLeft size={16} color={foreground} />
        </TouchableOpacity>
        <Heading className="text-lg font-bold text-foreground font-poppins">
          Incoming Transfers
        </Heading>
      </HStack>

      {isLoading ? (
        <Box className="flex-1 items-center justify-center">
          <ActivityIndicator className="text-foreground" />
        </Box>
      ) : !transfers || transfers.length === 0 ? (
        <Box className="flex-1 items-center justify-center">
          <Text className="text-sm text-muted-foreground font-medium">
            No transfers sent to you yet
          </Text>
        </Box>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          {pending.length > 0 ? (
            <>
              <Text className="text-xs font-bold text-muted-foreground mb-3 uppercase tracking-wider">
                Pending your response
              </Text>
              <VStack space="md" className="gap-y-2.5 mb-6">
                {pending.map((t: any) => (
                  <Box
                    key={t.id}
                    className="w-full bg-card border border-border/70 p-4 rounded-2xl shadow-sm"
                  >
                    <HStack className="justify-between items-start mb-1">
                      <Text className="text-base font-bold text-foreground">
                        ₹{t.submittedAmount}
                      </Text>
                      <Box className="px-2 py-0.5 rounded-md bg-secondary">
                        <Text className="text-[10px] font-bold text-amber-500">
                          Pending For Approval
                        </Text>
                      </Box>
                    </HStack>
                    <Text className="text-xs text-muted-foreground font-medium mb-1">
                      From {t.fieldManager?.fullName} · {t.project?.name}
                    </Text>
                    {t.description ? (
                      <Text className="text-xs text-foreground/80 my-1 bg-background/50 p-2 rounded-lg border border-border/40">
                        {t.description}
                      </Text>
                    ) : null}
                    <HStack className="gap-x-2 mt-2">
                      <TouchableOpacity
                        onPress={() =>
                          respond.mutate({ id: t.id, accept: true })
                        }
                        disabled={respond.isPending}
                        className="flex-1 bg-foreground py-2.5 rounded-xl items-center flex-row justify-center gap-x-1 border border-border"
                      >
                        <Check size={14} className="text-background" />
                        <Text className="text-background text-xs font-bold">
                          Accept
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() =>
                          respond.mutate({ id: t.id, accept: false })
                        }
                        disabled={respond.isPending}
                        className="flex-1 bg-secondary py-2.5 rounded-xl items-center flex-row justify-center gap-x-1 border border-border"
                      >
                        <Text className="text-destructive text-xs font-bold">
                          Reject
                        </Text>
                      </TouchableOpacity>
                    </HStack>
                  </Box>
                ))}
              </VStack>
            </>
          ) : null}

          {resolved.length > 0 ? (
            <>
              <Text className="text-xs font-bold text-muted-foreground mb-3 uppercase tracking-wider">
                Past transfers
              </Text>
              <VStack space="md" className="gap-y-2.5 pb-6">
                {resolved.map((t: any) => (
                  <Box
                    key={t.id}
                    className="w-full bg-card border border-border/70 p-4 rounded-2xl shadow-sm"
                  >
                    <HStack className="justify-between items-start mb-1">
                      <Text className="text-base font-bold text-foreground">
                        ₹{t.submittedAmount}
                      </Text>
                      <Box
                        className={`px-2 py-0.5 rounded-md ${transferStatusColor(t.transferStatus)}`}
                      >
                        <Text className="text-[10px] font-bold uppercase tracking-wider">
                          {t.transferStatus}
                        </Text>
                      </Box>
                    </HStack>
                    <Text className="text-xs text-muted-foreground font-medium">
                      From {t.fieldManager?.fullName} · {t.project?.name}
                    </Text>
                  </Box>
                ))}
              </VStack>
            </>
          ) : null}
        </ScrollView>
      )}
    </Box>
  );
}
