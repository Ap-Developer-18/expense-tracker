// app/office-admin/field-managers/[id]/projects/[projectId].tsx
import { Box } from "@/components/ui/box";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { getExpensesByFieldManager } from "@/server/expense";
import { getFieldManagerById } from "@/server/field-manager";
import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Send,
  XCircle,
} from "lucide-react-native";
import { ActivityIndicator, ScrollView, TouchableOpacity } from "react-native";

function statusMeta(status: string) {
  if (status === "APPROVED")
    return {
      badge: "text-green-700 bg-green-100",
      icon: <CheckCircle2 size={14} color="rgb(21 128 61)" />,
    };
  if (status === "REJECTED")
    return {
      badge: "text-red-700 bg-red-100",
      icon: <XCircle size={14} color="rgb(185 28 28)" />,
    };
  if (status === "PARTIALLY_APPROVED")
    return {
      badge: "text-amber-700 bg-amber-100",
      icon: <Clock size={14} color="rgb(180 83 9)" />,
    };
  return {
    badge: "text-muted-foreground bg-muted",
    icon: <Clock size={14} color="rgb(var(--muted-foreground))" />,
  };
}

function transferStatusColor(status: string) {
  if (status === "ACCEPTED") return "text-green-700 bg-green-100";
  if (status === "REJECTED") return "text-red-700 bg-red-100";
  return "text-amber-700 bg-amber-100";
}

function paidForLabel(paidFor: string) {
  if (paidFor === "TRANSFER") return "transfer";
  if (paidFor === "MISCELLANEOUS") return "miscellaneous";
  if (paidFor === "TRAVEL") return "travel";
  return paidFor?.replace("_", " ").toLowerCase();
}

export default function OfficeAdminFieldManagerProjectExpenses() {
  const { id, projectId } = useLocalSearchParams<{
    id: string;
    projectId: string;
  }>();
  const router = useRouter();

  const { data: fieldManager } = useQuery({
    queryKey: ["field-manager", id],
    queryFn: () => getFieldManagerById(id),
  });

  const { data: expenses, isLoading } = useQuery({
    queryKey: ["fm-project-expenses", id, projectId],
    queryFn: () => getExpensesByFieldManager(id, projectId),
  });

  const projectName = expenses?.[0]?.project?.name;

  return (
    <Box className="flex-1 bg-background">
      <HStack className="items-center gap-x-3 mb-2 border-b border-border pb-4">
        <TouchableOpacity
          onPress={() => router.back()}
          className="p-2 bg-secondary rounded-xl border border-border"
        >
          <ArrowLeft size={16} color="rgb(var(--foreground))" />
        </TouchableOpacity>
        <VStack>
          <Heading className="text-lg font-bold text-foreground">
            Expense Review
          </Heading>
          <Text className="text-xs text-muted-foreground">
            {fieldManager?.fullName || "Field Manager"}
            {projectName ? ` · ${projectName}` : ""}
          </Text>
        </VStack>
      </HStack>

      {isLoading ? (
        <Box className="flex-1 items-center justify-center">
          <ActivityIndicator color="rgb(var(--primary))" />
        </Box>
      ) : !expenses || expenses.length === 0 ? (
        <Box className="flex-1 items-center justify-center">
          <Text className="text-sm text-muted-foreground">
            No expenses on this project yet
          </Text>
        </Box>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          <VStack space="md" className="gap-y-2.5 mt-4">
            {expenses.map((expense: any) => {
              const meta = statusMeta(expense.status);
              const isTransfer = expense.paidFor === "TRANSFER";
              return (
                <Box
                  key={expense.id}
                  className="w-full bg-card border border-border p-4 rounded-2xl"
                >
                  <HStack className="justify-between items-start mb-1">
                    <Text className="text-sm font-bold">
                      ₹{expense.submittedAmount}
                    </Text>
                    <HStack
                      className={`items-center gap-x-1 px-2 py-1 rounded-md ${meta.badge}`}
                    >
                      {meta.icon}
                      <Text className="text-[10px] font-bold uppercase">
                        {expense.status.replace("_", " ")}
                      </Text>
                    </HStack>
                  </HStack>

                  <Text className="text-xs text-muted-foreground mb-1">
                    {expense.mode?.replace("_", " ")} · Paid to{" "}
                    {expense.receiver} · {paidForLabel(expense.paidFor)}
                  </Text>

                  {isTransfer ? (
                    <Box className="bg-muted rounded-lg p-2 mb-1">
                      <HStack className="items-center gap-x-1 mb-1">
                        <Send size={12} color="rgb(var(--muted-foreground))" />
                        <Text className="text-xs text-muted-foreground">
                          Transfer to {expense.transferToFieldManager?.fullName}
                        </Text>
                      </HStack>
                      <Box
                        className={`self-start px-1.5 py-0.5 rounded-md ${transferStatusColor(
                          expense.transferStatus || "PENDING",
                        )}`}
                      >
                        <Text className="text-[10px] font-bold uppercase">
                          {expense.transferStatus === "PENDING"
                            ? "Waiting for acceptance"
                            : expense.transferStatus === "ACCEPTED"
                              ? "Accepted"
                              : "Rejected"}
                        </Text>
                      </Box>
                    </Box>
                  ) : null}

                  {expense.description ? (
                    <Text className="text-xs text-muted-foreground mb-1">
                      {expense.description}
                    </Text>
                  ) : null}

                  <Text className="text-[11px] text-muted-foreground mb-2">
                    {new Date(expense.expenseDate).toLocaleDateString()}
                  </Text>

                  {expense.status !== "PENDING" && (
                    <Box className="bg-green-50 border border-green-200 rounded-lg p-2 mt-1">
                      <Text className="text-xs text-green-700 font-medium">
                        Approved ₹{expense.approvedAmount ?? 0} · Reimbursed ₹
                        {expense.reimbursedAmount}
                      </Text>
                      {expense.reviewedByAccountManager ? (
                        <Text className="text-[11px] text-green-700 mt-0.5">
                          Reviewed by{" "}
                          {expense.reviewedByAccountManager.fullName}
                        </Text>
                      ) : null}
                    </Box>
                  )}
                </Box>
              );
            })}
          </VStack>
        </ScrollView>
      )}
    </Box>
  );
}
