// modules/field-manager/index.tsx
import { useAuth } from "@/auth";
import { Box } from "@/components/ui/box";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { getMyProjectsAsFieldManager } from "@/server/assignment";
import { getIncomingTransfers, getMyExpenses } from "@/server/expense";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { ArrowRightLeft, ChevronRight, MapPin } from "lucide-react-native";
import { ActivityIndicator, ScrollView, TouchableOpacity } from "react-native";

export default function FieldManagerDashboard() {
  const router = useRouter();
  const { user } = useAuth();

  const { data: projects, isLoading } = useQuery({
    queryKey: ["my-projects-field-manager"],
    queryFn: () => getMyProjectsAsFieldManager(),
  });

  const { data: expenses } = useQuery({
    queryKey: ["my-expenses"],
    queryFn: () => getMyExpenses(),
  });

  const { data: incomingTransfers } = useQuery({
    queryKey: ["incoming-transfers"],
    queryFn: () => getIncomingTransfers(),
  });

  const pendingTransfersCount = (incomingTransfers || []).filter(
    (t: any) => t.transferStatus === "PENDING",
  ).length;

  const stats = (expenses || []).reduce(
    (acc, e) => {
      const isTransferAccepted =
        e.paidFor === "TRANSFER" && e.transferStatus === "ACCEPTED";

      if (isTransferAccepted) return acc;

      acc.submitted += e.submittedAmount;
      acc.approved += e.approvedAmount || 0;
      acc.reimbursed += e.reimbursedAmount;
      return acc;
    },
    { submitted: 0, approved: 0, reimbursed: 0 },
  );

  const acceptedIncoming = (incomingTransfers || []).filter(
    (t: any) => t.transferStatus === "ACCEPTED",
  );
  const incomingReimbursed = acceptedIncoming.reduce(
    (sum: number, t: any) => sum + t.submittedAmount,
    0,
  );

  const totalReimbursed = stats.reimbursed + incomingReimbursed;
  const receivable = stats.approved - totalReimbursed;

  return (
    <Box className="flex-1 bg-background">
      <VStack space="xs" className="mb-5">
        <Heading className="text-xl font-semibold">
          Welcome {user?.fullName || "Field Manager"}
        </Heading>
      </VStack>

      <Box className="bg-card border border-border rounded-2xl p-5 mb-4">
        <HStack className="justify-between mb-3">
          <VStack>
            <Text className="text-xs text-muted-foreground">Submitted</Text>
            <Text className="text-base font-bold">₹{stats.submitted}</Text>
          </VStack>
          <VStack>
            <Text className="text-xs text-muted-foreground">Approved</Text>
            <Text className="text-base font-bold">₹{stats.approved}</Text>
          </VStack>
        </HStack>
        <HStack className="justify-between">
          <VStack>
            <Text className="text-xs text-muted-foreground">Reimbursed</Text>
            <Text className="text-base font-bold">₹{totalReimbursed}</Text>
          </VStack>
          <VStack>
            <Text className="text-xs text-muted-foreground">
              {receivable < 0 ? "Payable" : "Receivable"}
            </Text>
            <Text
              className={`text-base font-bold ${
                receivable < 0 ? "text-red-600" : "text-green-600"
              }`}
            >
              ₹{Math.abs(receivable)}
            </Text>
          </VStack>
        </HStack>
      </Box>

      <TouchableOpacity
        onPress={() => router.push("/field-managers/incoming-transfers")}
        className="w-full bg-card border border-border rounded-2xl p-4 mb-6 flex-row items-center justify-between"
      >
        <HStack className="items-center gap-x-3">
          <Box className="size-10 rounded-xl bg-primary/10 items-center justify-center">
            <ArrowRightLeft size={18} color="rgb(var(--primary))" />
          </Box>
          <VStack>
            <Text className="text-sm font-semibold text-foreground">
              Incoming Transfers
            </Text>
            <Text className="text-xs text-muted-foreground">
              {pendingTransfersCount > 0
                ? `${pendingTransfersCount} waiting for your response`
                : "No pending transfers"}
            </Text>
          </VStack>
        </HStack>
        <HStack className="items-center gap-x-2">
          {pendingTransfersCount > 0 ? (
            <Box className="min-w-6 h-6 px-1.5 rounded-full bg-destructive items-center justify-center">
              <Text className="text-white text-xs font-bold">
                {pendingTransfersCount}
              </Text>
            </Box>
          ) : null}
          <ChevronRight size={18} color="rgb(var(--muted-foreground))" />
        </HStack>
      </TouchableOpacity>

      <Heading className="text-sm font-semibold text-muted-foreground mb-3">
        Your Projects
      </Heading>

      {isLoading ? (
        <Box className="flex-1 items-center justify-center">
          <ActivityIndicator color="rgb(var(--primary))" />
        </Box>
      ) : !projects || projects.length === 0 ? (
        <Box className="flex-1 items-center justify-center">
          <Text className="text-sm text-muted-foreground">No Project Yet.</Text>
        </Box>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          <VStack space="md" className="gap-y-2.5">
            {projects.map((assignment: any) => {
              const isEffectivelyActive =
                assignment.isActive && assignment.project.isActive;

              return (
                <TouchableOpacity
                  key={assignment.id}
                  onPress={() =>
                    router.push(
                      `/field-managers/projects/${assignment.project.id}`,
                    )
                  }
                  className="w-full bg-card border border-border p-5 rounded-2xl flex-row justify-between items-center"
                >
                  <VStack space="xs" className="flex-1">
                    <HStack className="items-center gap-x-2">
                      <Text className="text-base font-semibold text-foreground">
                        {assignment.project.name}
                      </Text>
                      <Box
                        className={`px-1.5 py-0.5 rounded-md ${
                          isEffectivelyActive ? "bg-primary/10" : "bg-muted"
                        }`}
                      >
                        <Text
                          className={`text-[10px] font-bold uppercase ${
                            isEffectivelyActive
                              ? "text-primary"
                              : "text-muted-foreground"
                          }`}
                        >
                          {isEffectivelyActive ? "Active" : "Inactive"}
                        </Text>
                      </Box>
                    </HStack>
                    <HStack className="items-center gap-x-1">
                      <MapPin size={12} color="rgb(var(--muted-foreground))" />
                      <Text className="text-xs text-muted-foreground">
                        {assignment.project.location}
                      </Text>
                    </HStack>
                  </VStack>
                  <ChevronRight
                    size={18}
                    color="rgb(var(--muted-foreground))"
                  />
                </TouchableOpacity>
              );
            })}
          </VStack>
        </ScrollView>
      )}
    </Box>
  );
}
