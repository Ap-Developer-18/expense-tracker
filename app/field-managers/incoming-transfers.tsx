import { Box } from "@/components/ui/box";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { getIncomingTransfers, respondToTransfer } from "@/server/expense";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { ArrowLeft, Check, X } from "lucide-react-native";
import { ActivityIndicator, ScrollView, TouchableOpacity } from "react-native";

function transferStatusColor(status: string) {
  if (status === "ACCEPTED") return "text-green-600 bg-green-100";
  if (status === "REJECTED") return "text-red-600 bg-red-100";
  return "text-amber-600 bg-amber-100";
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

  return (
    <Box className="flex-1 bg-background">
      <HStack className="items-center gap-x-3 mb-5 border-b border-border pb-4">
        <TouchableOpacity
          onPress={() => router.back()}
          className="p-2 bg-secondary rounded-xl border border-border"
        >
          <ArrowLeft size={16} color="rgb(var(--foreground))" />
        </TouchableOpacity>
        <Heading className="text-lg font-bold text-foreground">
          Incoming Transfers
        </Heading>
      </HStack>

      {isLoading ? (
        <Box className="flex-1 items-center justify-center">
          <ActivityIndicator color="rgb(var(--primary))" />
        </Box>
      ) : !transfers || transfers.length === 0 ? (
        <Box className="flex-1 items-center justify-center">
          <Text className="text-sm text-muted-foreground">
            No transfers sent to you yet
          </Text>
        </Box>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          {pending.length > 0 ? (
            <>
              <Text className="text-xs font-semibold text-muted-foreground mb-2 uppercase">
                Pending your response
              </Text>
              <VStack space="md" className="gap-y-2.5 mb-6">
                {pending.map((t: any) => (
                  <Box
                    key={t.id}
                    className="w-full bg-card border border-border p-4 rounded-2xl"
                  >
                    <HStack className="justify-between items-start mb-1">
                      <Text className="text-sm font-bold">
                        ₹{t.submittedAmount}
                      </Text>
                      <Box className="px-2 py-1 rounded-md bg-amber-100">
                        <Text className="text-[10px] font-bold uppercase text-amber-600">
                          Pending
                        </Text>
                      </Box>
                    </HStack>
                    <Text className="text-xs text-muted-foreground mb-1">
                      From {t.fieldManager?.fullName} · {t.project?.name}
                    </Text>
                    {t.description ? (
                      <Text className="text-xs text-muted-foreground mb-2">
                        {t.description}
                      </Text>
                    ) : null}
                    <HStack className="gap-x-2 mt-1">
                      <TouchableOpacity
                        onPress={() =>
                          respond.mutate({ id: t.id, accept: true })
                        }
                        disabled={respond.isPending}
                        className="flex-1 bg-primary py-2 rounded-lg items-center flex-row justify-center gap-x-1"
                      >
                        <Check size={14} color="white" />
                        <Text className="text-white text-xs font-semibold">
                          Accept
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() =>
                          respond.mutate({ id: t.id, accept: false })
                        }
                        disabled={respond.isPending}
                        className="flex-1 bg-destructive/10 py-2 rounded-lg items-center flex-row justify-center gap-x-1"
                      >
                        <X size={14} color="rgb(var(--destructive))" />
                        <Text className="text-destructive text-xs font-semibold">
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
              <Text className="text-xs font-semibold text-muted-foreground mb-2 uppercase">
                Past transfers
              </Text>
              <VStack space="md" className="gap-y-2.5">
                {resolved.map((t: any) => (
                  <Box
                    key={t.id}
                    className="w-full bg-card border border-border p-4 rounded-2xl"
                  >
                    <HStack className="justify-between items-start mb-1">
                      <Text className="text-sm font-bold">
                        ₹{t.submittedAmount}
                      </Text>
                      <Box
                        className={`px-2 py-1 rounded-md ${transferStatusColor(t.transferStatus)}`}
                      >
                        <Text className="text-[10px] font-bold uppercase">
                          {t.transferStatus}
                        </Text>
                      </Box>
                    </HStack>
                    <Text className="text-xs text-muted-foreground">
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
