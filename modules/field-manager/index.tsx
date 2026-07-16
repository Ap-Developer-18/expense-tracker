// modules/field-manager/index.tsx
import { useAuth } from "@/auth";
import { Box } from "@/components/ui/box";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { useThemeColor } from "@/lib/theme-colors";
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

  const mutedForground = useThemeColor("mutedForeground");

  return (
    <Box className="flex-1 bg-background pt-2">
      <VStack space="xs" className="mb-5">
        <Text className="text-xs text-muted-foreground font-medium">
          Overview
        </Text>
        <Heading className="text-2xl font-bold text-foreground font-poppins">
          Welcome {user?.fullName || "Field Manager"}
        </Heading>
      </VStack>

      {/* Premium Elegant Card with Soft Border */}
      <Box className="bg-card border border-border/70 rounded-2xl p-5 mb-4 shadow-sm">
        <HStack className="justify-between mb-4 border-b border-border/40 pb-3.5">
          <VStack>
            <Text className="text-xs font-semibold text-muted-foreground">
              Submitted
            </Text>
            <Text className="text-xl font-bold text-foreground mt-1">
              ₹{stats.submitted}
            </Text>
          </VStack>
          <VStack className="items-end">
            <Text className="text-xs font-semibold text-muted-foreground">
              Approved
            </Text>
            <Text className="text-xl font-bold text-foreground mt-1">
              ₹{stats.approved}
            </Text>
          </VStack>
        </HStack>
        <HStack className="justify-between">
          <VStack>
            <Text className="text-xs font-semibold text-muted-foreground">
              Reimbursed
            </Text>
            <Text className="text-xl font-bold text-foreground mt-1">
              ₹{totalReimbursed}
            </Text>
          </VStack>
          <VStack className="items-end">
            <Text className="text-xs font-semibold text-muted-foreground">
              {receivable < 0 ? "Payable to firm" : "Receivable amount"}
            </Text>
            <Text
              className={`text-xl font-bold mt-1 ${
                receivable < 0 ? "text-red-500" : "text-emerald-500"
              }`}
            >
              ₹{Math.abs(receivable)}
            </Text>
          </VStack>
        </HStack>
      </Box>

      {/* Modern Soft Transfer Action Bar */}
      <TouchableOpacity
        onPress={() => router.push("/field-managers/incoming-transfers")}
        activeOpacity={0.7}
        className="w-full bg-card border border-border/80 rounded-2xl p-4 mb-6 flex-row items-center justify-between shadow-sm"
      >
        <HStack className="items-center gap-x-3">
          <Box className="size-10 rounded-xl bg-secondary items-center justify-center border border-border/20">
            <ArrowRightLeft size={18} color={mutedForground} />
          </Box>
          <VStack>
            <Text className="text-sm font-bold text-foreground">
              Incoming Transfers
            </Text>
            <Text className="text-xs text-muted-foreground mt-0.5">
              {pendingTransfersCount > 0
                ? `${pendingTransfersCount} waiting for your response`
                : "No pending transfers"}
            </Text>
          </VStack>
        </HStack>
        <HStack className="items-center gap-x-2">
          {pendingTransfersCount > 0 ? (
            <Box className="px-2.5 py-0.5 rounded-full bg-destructive items-center justify-center">
              <Text className="text-white text-[10px] font-bold">
                {pendingTransfersCount}
              </Text>
            </Box>
          ) : null}
          <ChevronRight size={18} color={mutedForground} />
        </HStack>
      </TouchableOpacity>

      <Heading className="text-sm font-bold text-muted-foreground mb-3 font-poppins">
        Your Projects
      </Heading>

      {isLoading ? (
        <Box className="flex-1 items-center justify-center py-8">
          <ActivityIndicator className="text-foreground" />
        </Box>
      ) : !projects || projects.length === 0 ? (
        <Box className="flex-1 items-center justify-center py-12">
          <Text className="text-sm text-muted-foreground font-medium">
            No projects assigned yet.
          </Text>
        </Box>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          <VStack space="md" className="gap-y-2.5 pb-6">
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
                  activeOpacity={0.7}
                  className="w-full bg-card border border-border/70 p-5 rounded-2xl flex-row justify-between items-center shadow-sm"
                >
                  <VStack space="xs" className="flex-1">
                    <HStack className="items-center gap-x-2">
                      <Text className="text-base font-bold text-foreground font-poppins">
                        {assignment.project.name}
                      </Text>
                      <Box
                        className={`px-2 py-0.5 rounded-md ${
                          isEffectivelyActive ? "bg-secondary" : "bg-muted"
                        }`}
                      >
                        <Text
                          className={`text-[9px] font-bold ${
                            isEffectivelyActive
                              ? "text-foreground"
                              : "text-muted-foreground"
                          }`}
                        >
                          {isEffectivelyActive ? "Active" : "Inactive"}
                        </Text>
                      </Box>
                    </HStack>
                    <HStack className="items-center gap-x-1 mt-1">
                      <MapPin size={12} color={mutedForground} />
                      <Text className="text-xs text-muted-foreground font-medium">
                        {assignment.project.location}
                      </Text>
                    </HStack>
                  </VStack>
                  <ChevronRight size={18} color={mutedForground} />
                </TouchableOpacity>
              );
            })}
          </VStack>
        </ScrollView>
      )}
    </Box>
  );
}
