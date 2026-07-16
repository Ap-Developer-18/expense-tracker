// app/office-admin/field-managers/[id]/projects/[projectId].tsx
import { Box } from "@/components/ui/box";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { useThemeColor } from "@/lib/theme-colors";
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

function getStatusStyles(status: string) {
  switch (status) {
    case "APPROVED":
    case "ACCEPTED":
      return {
        textClass: "text-emerald-600 dark:text-emerald-400",
        bgClass: "bg-emerald-500/10 border border-emerald-500/20",
        color: "#10b981", // Emerald Green
        type: "success",
      };
    case "REJECTED":
      return {
        textClass: "text-red-600 dark:text-red-400",
        bgClass: "bg-red-500/10 border border-red-500/20",
        color: "#ef4444", // Red
        type: "error",
      };
    case "PARTIALLY_APPROVED":
    case "PENDING":
      return {
        textClass: "text-amber-600 dark:text-amber-400",
        bgClass: "bg-amber-500/10 border border-amber-500/20",
        color: "#f59e0b", // Amber/Yellow
        type: "warning",
      };
    default:
      return {
        textClass: "text-muted-foreground",
        bgClass: "bg-muted border border-border/30",
        color: "#6b7280", // Muted Gray
        type: "muted",
      };
  }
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

  // Hooks top-level registration sequence (Locking Hooks Lifecycle Rules)
  const primaryColor = useThemeColor("primary");
  const foregroundColor = useThemeColor("foreground");
  const mutedForeground = useThemeColor("mutedForeground");

  const { data: fieldManager } = useQuery({
    queryKey: ["field-manager", id],
    queryFn: () => getFieldManagerById(id),
  });

  const { data: expenses, isLoading } = useQuery({
    queryKey: ["fm-project-expenses", id, projectId],
    queryFn: () => getExpensesByFieldManager(id, projectId),
  });

  const projectName = expenses?.[0]?.project?.name;
  const foreground = useThemeColor("foreground");

  return (
    <Box className="flex-1 bg-background">
      <HStack className="items-center gap-x-3 mb-4 border-b border-border pb-4 pt-2">
        <TouchableOpacity
          onPress={() => router.back()}
          activeOpacity={0.7}
          className="p-2 bg-card rounded-xl border border-border shadow-sm"
        >
          <ArrowLeft size={16} color={foregroundColor} />
        </TouchableOpacity>
        <VStack className="flex-1">
          <Heading className="text-lg font-bold text-foreground font-poppins">
            Expense Review
          </Heading>
          <Text className="text-xs text-muted-foreground font-medium mt-0.5">
            {fieldManager?.fullName || "Field Manager"}
            {projectName ? ` · ${projectName}` : ""}
          </Text>
        </VStack>
      </HStack>

      {isLoading ? (
        <Box className="flex-1 items-center justify-center py-12">
          <ActivityIndicator className="text-foreground" />
        </Box>
      ) : !expenses || expenses.length === 0 ? (
        <Box className="flex-1 items-center justify-center py-16">
          <Text className="text-sm text-muted-foreground font-medium">
            No expenses on this project yet
          </Text>
        </Box>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          <VStack space="md" className="gap-y-2.5 pb-6">
            {expenses.map((expense: any) => {
              const meta = getStatusStyles(expense.status);
              const transferMeta = getStatusStyles(
                expense.transferStatus || "PENDING",
              );
              const isTransfer = expense.paidFor === "TRANSFER";

              return (
                <Box
                  key={expense.id}
                  className="w-full bg-card border border-border p-5 rounded-2xl shadow-sm"
                >
                  {/* Top Row: Amount & Elegant Pill Status Badge */}
                  <HStack className="justify-between items-center mb-3">
                    <Text className="text-xl font-bold text-foreground font-poppins">
                      ₹{expense.submittedAmount}
                    </Text>

                    {/* Dynamic Badge Component */}
                    <Box
                      className={`flex-row items-center gap-x-1.5 px-3 py-1 rounded-full ${meta.bgClass}`}
                    >
                      {meta.type === "success" && (
                        <CheckCircle2 size={12} color={meta.color} />
                      )}
                      {meta.type === "error" && (
                        <XCircle size={12} color={meta.color} />
                      )}
                      {(meta.type === "warning" || meta.type === "muted") && (
                        <Clock size={12} color={meta.color} />
                      )}

                      <Text
                        className={`text-[9px] font-bold uppercase tracking-wider ${meta.textClass}`}
                      >
                        {expense.status.replace("_", " ")}
                      </Text>
                    </Box>
                  </HStack>

                  <Text className="text-xs text-muted-foreground font-medium mb-1">
                    {expense.mode?.replace("_", " ")} · Paid to{" "}
                    {expense.receiver} · {paidForLabel(expense.paidFor)}
                  </Text>

                  {isTransfer ? (
                    <Box className="bg-background/80 border border-border/40 rounded-xl p-3 my-1.5">
                      <HStack className="items-center gap-x-1.5 mb-1.5">
                        <Send size={12} color={mutedForeground} />
                        <Text className="text-xs text-foreground font-semibold">
                          Transfer to {expense.transferToFieldManager?.fullName}
                        </Text>
                      </HStack>
                      <Box
                        className={`self-start px-2 py-0.5 rounded-md ${transferMeta.bgClass}`}
                      >
                        <Text
                          className={`text-[9px] font-bold uppercase tracking-wider ${transferMeta.textClass}`}
                        >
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
                    <Text className="text-xs text-foreground/90 my-1 bg-background/40 p-2 rounded-lg border border-border/30">
                      {expense.description}
                    </Text>
                  ) : null}

                  <HStack className="justify-between items-center mt-2.5 pt-2.5 border-t border-border/30">
                    <Text className="text-[10px] text-muted-foreground font-bold font-poppins">
                      {new Date(expense.expenseDate).toLocaleDateString()}
                    </Text>

                    {expense.status !== "PENDING" && (
                      <Box className="bg-secondary/40 border border-border/50 rounded-xl px-3 py-1.5 items-end max-w-[70%]">
                        <Text className="text-xs text-foreground font-bold">
                          Appr: ₹{expense.approvedAmount ?? 0} · Reimb: ₹
                          {expense.reimbursedAmount}
                        </Text>
                        {expense.reviewedByAccountManager ? (
                          <Text className="text-[9px] text-muted-foreground font-semibold mt-0.5">
                            By {expense.reviewedByAccountManager.fullName}
                          </Text>
                        ) : null}
                      </Box>
                    )}
                  </HStack>
                </Box>
              );
            })}
          </VStack>
        </ScrollView>
      )}
    </Box>
  );
}
