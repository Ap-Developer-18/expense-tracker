// modules/field-manager/project-detail.tsx
import { useAuth } from "@/auth";
import { Box } from "@/components/ui/box";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { useThemeColor } from "@/lib/theme-colors";
import {
  getActiveFieldManagersForProject,
  getMyProjectsAsFieldManager,
} from "@/server/assignment";
import {
  createExpense,
  getIncomingTransfers,
  getMyExpenses,
} from "@/server/expense";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, ChevronDown, Plus, Send } from "lucide-react-native";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { z } from "zod";

const MODE_OPTIONS = [
  { value: "CASH", label: "Cash" },
  { value: "UPI", label: "UPI" },
  { value: "BANK_TRANSFER", label: "Bank Transfer" },
] as const;

const PAID_FOR_OPTIONS = [
  { value: "MISCELLANEOUS", label: "Futkar Kharch" },
  { value: "TRAVEL", label: "Yatra Kharch" },
  { value: "PURCHASE", label: "Futkar Khareed" },
  { value: "GST_INVOICE", label: "Gst Invoice" },
  { value: "STAFF_PAYMENT", label: "Payment to Staff" },
  { value: "TRANSFER", label: "Transfer to Staff" },
  { value: "RETURN_TO_FIRM", label: "Returns to Firm" },
] as const;

const expenseFormSchema = z
  .object({
    submittedAmount: z
      .number({ error: "Enter a valid amount" })
      .positive("Amount must be greater than 0"),
    expenseDate: z.string().min(1, "Select a date"),
    mode: z.enum(["CASH", "UPI", "BANK_TRANSFER"], {
      error: "Select a payment mode",
    }),
    receiver: z.string().min(2, "Receiver name is required"),
    paidFor: z.enum(
      [
        "MISCELLANEOUS",
        "TRAVEL",
        "PURCHASE",
        "GST_INVOICE",
        "STAFF_PAYMENT",
        "TRANSFER",
        "RETURN_TO_FIRM",
      ],
      { error: "Select what this was paid for" },
    ),
    description: z.string().optional(),
    transferToFieldManagerId: z.string().optional().nullable(),
  })
  .refine(
    (data) => {
      if (data.paidFor === "TRANSFER") {
        return (
          typeof data.transferToFieldManagerId === "string" &&
          data.transferToFieldManagerId.length > 0
        );
      }
      return true;
    },
    {
      message: "Select a field manager to transfer to",
      path: ["transferToFieldManagerId"],
    },
  );

const getPaidForLabel = (value: string) => {
  return PAID_FOR_OPTIONS.find((item) => item.value === value)?.label ?? value;
};

// 💡 NEW DESIGN: Premium alert layout with border details
function getStatusStyles(status: string) {
  switch (status) {
    case "APPROVED":
    case "ACCEPTED":
      return {
        textClass: "text-emerald-600 dark:text-emerald-400",
        bgClass:
          "bg-emerald-50 dark:bg-emerald-950/45 border border-emerald-200/50 dark:border-emerald-500/20",
      };
    case "REJECTED":
      return {
        textClass: "text-red-600 dark:text-red-400",
        bgClass:
          "bg-red-50 dark:bg-red-950/45 border border-red-200/50 dark:border-red-500/20",
      };
    case "PARTIALLY_APPROVED":
    case "PENDING":
      return {
        textClass: "text-amber-600 dark:text-amber-400",
        bgClass:
          "bg-amber-50 dark:bg-amber-950/45 border border-amber-200/50 dark:border-amber-500/20",
      };
    default:
      return {
        textClass: "text-muted-foreground",
        bgClass: "bg-muted border border-border/30",
      };
  }
}

function toISODate(d: Date) {
  return d.toISOString().split("T")[0];
}

function getDateOptions() {
  const today = new Date();
  return [0, 1, 2].map((offset) => {
    const d = new Date(today);
    d.setDate(today.getDate() - offset);
    return {
      value: toISODate(d),
      label:
        offset === 0 ? "Today" : offset === 1 ? "Yesterday" : "The Day Before",
    };
  });
}

export default function FieldManagerProjectDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [modalOpen, setModalOpen] = useState(false);
  const [pickerFor, setPickerFor] = useState<
    "mode" | "paidFor" | "transferTo" | null
  >(null);

  const mutedForeground = useThemeColor("mutedForeground");
  const foregroundColor = useThemeColor("foreground");

  const dateOptions = useMemo(() => getDateOptions(), []);
  const [form, setForm] = useState({
    submittedAmount: "",
    expenseDate: dateOptions[0].value,
    mode: "" as (typeof MODE_OPTIONS)[number]["value"] | "",
    receiver: "",
    paidFor: "" as (typeof PAID_FOR_OPTIONS)[number]["value"] | "",
    description: "",
    transferToFieldManagerId: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data: expenses, isLoading } = useQuery({
    queryKey: ["my-expenses", id],
    queryFn: () => getMyExpenses(id),
  });

  const { data: myAssignments } = useQuery({
    queryKey: ["my-projects-field-manager"],
    queryFn: () => getMyProjectsAsFieldManager(),
  });

  const { data: projectFieldManagers } = useQuery({
    queryKey: ["project-active-field-managers", id],
    queryFn: () => getActiveFieldManagersForProject(id),
    enabled: !!id,
  });

  const { data: incomingTransfers } = useQuery({
    queryKey: ["incoming-transfers"],
    queryFn: () => getIncomingTransfers(),
  });

  const transferTargets = (projectFieldManagers || []).filter(
    (fm: any) => fm.id !== user?.id,
  );

  const assignment = (myAssignments || []).find(
    (a: any) => a.project?.id === id || a.projectId === id,
  );
  const canSubmitExpenses =
    !!assignment && assignment.isActive && assignment.project?.isActive;

  const stats = (expenses || []).reduce(
    (acc, e: any) => {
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
    (t: any) =>
      t.transferStatus === "ACCEPTED" &&
      (t.project?.id === id || t.projectId === id),
  );
  const incomingReimbursed = acceptedIncoming.reduce(
    (sum: number, t: any) => sum + t.submittedAmount,
    0,
  );

  const totalReimbursed = stats.reimbursed + incomingReimbursed;
  const receivable = stats.approved - totalReimbursed;

  const resetForm = () => {
    setForm({
      submittedAmount: "",
      expenseDate: dateOptions[0].value,
      mode: "",
      receiver: "",
      paidFor: "",
      description: "",
      transferToFieldManagerId: "",
    });
    setErrors({});
  };

  const submit = useMutation({
    mutationFn: (payload: z.infer<typeof expenseFormSchema>) =>
      createExpense({
        projectId: id,
        submittedAmount: payload.submittedAmount,
        expenseDate: payload.expenseDate,
        mode: payload.mode,
        receiver: payload.receiver,
        paidFor: payload.paidFor,
        description: payload.description,
        transferToFieldManagerId:
          payload.paidFor === "TRANSFER"
            ? (payload.transferToFieldManagerId ?? undefined)
            : undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-expenses", id] });
      queryClient.invalidateQueries({ queryKey: ["my-expenses"] });
      setModalOpen(false);
      resetForm();
    },
    onError: (err: any) => {
      setErrors({
        _root: err?.response?.data?.message || "Failed to submit expense",
      });
    },
  });

  const handleSubmit = () => {
    const result = expenseFormSchema.safeParse({
      ...form,
      submittedAmount: Number(form.submittedAmount),
      mode: form.mode || undefined,
      paidFor: form.paidFor || undefined,
      description: form.description.trim() || undefined,
      transferToFieldManagerId: form.transferToFieldManagerId || undefined,
    });
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        fieldErrors[issue.path[0] as string] = issue.message;
      });
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    submit.mutate(result.data);
  };

  const modeLabel = MODE_OPTIONS.find((m) => m.value === form.mode)?.label;
  const paidForLabel = PAID_FOR_OPTIONS.find(
    (p) => p.value === form.paidFor,
  )?.label;
  const transferToLabel = transferTargets.find(
    (fm: any) => fm.id === form.transferToFieldManagerId,
  )?.fullName;

  return (
    <Box className="flex-1 bg-background">
      <HStack className="items-center gap-x-3 mb-5 border-b border-border pb-4 pt-2">
        <TouchableOpacity
          onPress={() => router.back()}
          className="p-2 bg-card rounded-xl border border-border shadow-sm"
        >
          <ArrowLeft size={16} color={foregroundColor} />
        </TouchableOpacity>
        <Heading className="text-lg font-bold text-foreground font-poppins">
          Project Expenses
        </Heading>
      </HStack>

      <Box className="bg-card border border-border/70 rounded-2xl p-5 mb-4 shadow-sm">
        <HStack className="justify-between mb-4 border-b border-border/40 pb-3">
          <VStack>
            <Text className="text-xs font-semibold text-muted-foreground">
              Submitted
            </Text>
            <Text className="text-lg font-bold text-foreground mt-0.5">
              ₹{stats.submitted}
            </Text>
          </VStack>
          <VStack className="items-end">
            <Text className="text-xs font-semibold text-muted-foreground">
              Approved
            </Text>
            <Text className="text-lg font-bold text-foreground mt-0.5">
              ₹{stats.approved}
            </Text>
          </VStack>
        </HStack>
        <HStack className="justify-between">
          <VStack>
            <Text className="text-xs font-semibold text-muted-foreground">
              Reimbursed
            </Text>
            <Text className="text-lg font-bold text-foreground mt-0.5">
              ₹{totalReimbursed}
            </Text>
          </VStack>
          <VStack className="items-end">
            <Text className="text-xs font-semibold text-muted-foreground">
              {receivable < 0 ? "Payable" : "Receivable"}
            </Text>
            <Text
              className={`text-lg font-bold mt-0.5 ${
                receivable < 0 ? "text-red-500" : "text-emerald-500"
              }`}
            >
              ₹{Math.abs(receivable)}
            </Text>
          </VStack>
        </HStack>
      </Box>

      {assignment && !canSubmitExpenses ? (
        <Box className="bg-muted border border-border rounded-xl p-3 mb-4">
          <Text className="text-xs text-muted-foreground text-center font-medium">
            You are no longer active on this project. You can view past
            expenses, but new expenses can't be submitted.
          </Text>
        </Box>
      ) : null}

      {isLoading ? (
        <Box className="flex-1 items-center justify-center py-6">
          <ActivityIndicator className="text-foreground" />
        </Box>
      ) : !expenses || expenses.length === 0 ? (
        <Box className="flex-1 items-center justify-center py-12">
          <Text className="text-sm text-muted-foreground font-medium">
            No expenses submitted yet
          </Text>
        </Box>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          <VStack space="md" className="gap-y-2.5 pb-28">
            {expenses.map((expense: any) => {
              // Get dynamic responsive status colors
              const expenseStatus = getStatusStyles(expense.status);
              const transferStatus = getStatusStyles(
                expense.transferStatus || "PENDING",
              );

              return (
                <Box
                  key={expense.id}
                  className="w-full bg-card border border-border/70 p-4 rounded-2xl shadow-sm"
                >
                  <HStack className="justify-between items-start mb-1.5">
                    <Text className="text-base font-bold text-foreground font-poppins">
                      ₹{expense.submittedAmount}
                    </Text>
                    {/* 💡 FIXED: Now uses beautiful responsive dynamic style configuration */}
                    <Box
                      className={`px-2 py-0.5 rounded-md ${expenseStatus.bgClass}`}
                    >
                      <Text
                        className={`text-[9px] font-bold uppercase tracking-wider ${expenseStatus.textClass}`}
                      >
                        {expense.status.replace("_", " ")}
                      </Text>
                    </Box>
                  </HStack>

                  <Text className="text-xs text-muted-foreground font-medium mb-1">
                    {expense.mode?.replace("_", " ")} · Paid to{" "}
                    {expense.receiver} · {getPaidForLabel(expense.paidFor)}
                  </Text>

                  {expense.paidFor === "TRANSFER" ? (
                    <Box className="bg-background/80 border border-border/40 rounded-xl p-3 my-1.5">
                      <HStack className="items-center gap-x-1.5">
                        <Send size={12} color={mutedForeground} />
                        <Text className="text-xs text-foreground font-semibold">
                          To {expense.transferToFieldManager?.fullName}
                        </Text>
                      </HStack>
                      {/* 💡 FIXED: Now uses beautiful responsive transfer style pill */}
                      <Box
                        className={`self-start px-2 py-0.5 rounded-md mt-1.5 ${transferStatus.bgClass}`}
                      >
                        <Text
                          className={`text-[9px] font-bold uppercase tracking-wider ${transferStatus.textClass}`}
                        >
                          {expense.transferStatus === "PENDING"
                            ? "Waiting for acceptance"
                            : expense.transferStatus}
                        </Text>
                      </Box>
                    </Box>
                  ) : null}

                  {expense.description ? (
                    <Text className="text-xs text-foreground/90 my-1 bg-background/40 p-2 rounded-lg border border-border/30">
                      {expense.description}
                    </Text>
                  ) : null}

                  <HStack className="justify-between items-center mt-2 pt-2 border-t border-border/30">
                    <Text className="text-[10px] text-muted-foreground font-bold font-poppins">
                      {new Date(expense.expenseDate).toLocaleDateString()}
                    </Text>
                    {expense.status !== "PENDING" && (
                      <Text className="text-[11px] text-muted-foreground font-semibold">
                        Appr: ₹{expense.approvedAmount ?? 0} · Reimb: ₹
                        {expense.reimbursedAmount}
                      </Text>
                    )}
                  </HStack>
                </Box>
              );
            })}
          </VStack>
        </ScrollView>
      )}

      {/* Floating Glassmorphic Quick Action Bar (Center Aligned Menu Layout) */}
      {canSubmitExpenses && (
        <Box className="absolute bottom-6 left-0 right-0 items-center justify-center pointer-events-box-none">
          <TouchableOpacity
            onPress={() => setModalOpen(true)}
            activeOpacity={0.85}
            className="flex-row items-center gap-x-2 bg-card/75 border border-border/60 px-6 py-3.5 rounded-full shadow-lg backdrop-blur-md"
          >
            <Plus size={18} color={foregroundColor} />
            <Text className="text-sm font-bold text-foreground">
              New Expense
            </Text>
          </TouchableOpacity>
        </Box>
      )}

      {/* New Expense Form Sheet */}
      <Modal visible={modalOpen} animationType="slide" transparent>
        <Box className="flex-1 justify-end bg-black/50">
          <Box className="bg-background rounded-t-3xl p-5 max-h-[85%] border-t border-border/40">
            <Heading className="text-base font-bold mb-4 text-foreground font-poppins">
              Submit New Expense
            </Heading>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text className="text-xs font-bold text-muted-foreground mb-1.5 uppercase tracking-wider">
                Amount
              </Text>
              <TextInput
                value={form.submittedAmount}
                onChangeText={(v) =>
                  setForm((f) => ({ ...f, submittedAmount: v }))
                }
                keyboardType="numeric"
                placeholder="e.g. 5000"
                placeholderTextColor={mutedForeground}
                className="border border-border bg-card rounded-xl p-3 mb-1 text-foreground font-medium"
              />
              {errors.submittedAmount ? (
                <Text className="text-xs text-destructive mb-2 font-medium">
                  {errors.submittedAmount}
                </Text>
              ) : (
                <Box className="mb-2" />
              )}

              <Text className="text-xs font-bold text-muted-foreground mb-1.5 uppercase tracking-wider">
                Date
              </Text>
              <HStack className="gap-x-2 mb-1">
                {dateOptions.map((opt) => (
                  <TouchableOpacity
                    key={opt.value}
                    onPress={() =>
                      setForm((f) => ({ ...f, expenseDate: opt.value }))
                    }
                    className={`flex-1 py-2.5 rounded-xl items-center border ${
                      form.expenseDate === opt.value
                        ? "bg-foreground border-border"
                        : "bg-card border-border"
                    }`}
                  >
                    <Text
                      className={`text-xs font-bold ${
                        form.expenseDate === opt.value
                          ? "text-background"
                          : "text-muted-foreground"
                      }`}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </HStack>
              <Box className="mb-2" />

              <Text className="text-xs font-bold text-muted-foreground mb-1.5 uppercase tracking-wider">
                Mode
              </Text>
              <TouchableOpacity
                onPress={() => setPickerFor("mode")}
                className="border border-border bg-card rounded-xl p-3 mb-1 flex-row justify-between items-center"
              >
                <Text
                  className={
                    modeLabel
                      ? "text-foreground text-sm font-medium"
                      : "text-muted-foreground text-sm font-medium"
                  }
                >
                  {modeLabel || "Select payment mode"}
                </Text>
                <ChevronDown size={16} color={mutedForeground} />
              </TouchableOpacity>
              {errors.mode ? (
                <Text className="text-xs text-destructive mb-2 font-medium">
                  {errors.mode}
                </Text>
              ) : (
                <Box className="mb-2" />
              )}

              <Text className="text-xs font-bold text-muted-foreground mb-1.5 uppercase tracking-wider">
                Paid For
              </Text>
              <TouchableOpacity
                onPress={() => setPickerFor("paidFor")}
                className="border border-border bg-card rounded-xl p-3 mb-1 flex-row justify-between items-center"
              >
                <Text
                  className={
                    paidForLabel
                      ? "text-foreground text-sm font-medium"
                      : "text-muted-foreground text-sm font-medium"
                  }
                >
                  {paidForLabel || "Select category"}
                </Text>
                <ChevronDown size={16} color={mutedForeground} />
              </TouchableOpacity>
              {errors.paidFor ? (
                <Text className="text-xs text-destructive mb-2 font-medium">
                  {errors.paidFor}
                </Text>
              ) : (
                <Box className="mb-2" />
              )}

              {form.paidFor === "TRANSFER" ? (
                <>
                  <Text className="text-xs font-bold text-muted-foreground mb-1.5 uppercase tracking-wider">
                    Transfer To
                  </Text>
                  <TouchableOpacity
                    onPress={() => setPickerFor("transferTo")}
                    className="border border-border bg-card rounded-xl p-3 mb-1 flex-row justify-between items-center"
                  >
                    <Text
                      className={
                        transferToLabel
                          ? "text-foreground text-sm font-medium"
                          : "text-muted-foreground text-sm font-medium"
                      }
                    >
                      {transferToLabel || "Select field manager"}
                    </Text>
                    <ChevronDown size={16} color={mutedForeground} />
                  </TouchableOpacity>
                  {errors.transferToFieldManagerId ? (
                    <Text className="text-xs text-destructive mb-2 font-medium">
                      {errors.transferToFieldManagerId}
                    </Text>
                  ) : (
                    <Box className="mb-2" />
                  )}
                </>
              ) : null}

              <Text className="text-xs font-bold text-muted-foreground mb-1.5 uppercase tracking-wider">
                Paid To
              </Text>
              <TextInput
                value={form.receiver}
                onChangeText={(v) => setForm((f) => ({ ...f, receiver: v }))}
                placeholder="Name of receiver"
                placeholderTextColor={mutedForeground}
                className="border border-border bg-card rounded-xl p-3 mb-1 text-foreground font-medium"
              />
              {errors.receiver ? (
                <Text className="text-xs text-destructive mb-2 font-medium">
                  {errors.receiver}
                </Text>
              ) : (
                <Box className="mb-2" />
              )}

              <Text className="text-xs font-bold text-muted-foreground mb-1.5 uppercase tracking-wider">
                Details
              </Text>
              <TextInput
                value={form.description}
                onChangeText={(v) => setForm((f) => ({ ...f, description: v }))}
                placeholder="Any additional details (optional)"
                placeholderTextColor={mutedForeground}
                multiline
                numberOfLines={3}
                className="border border-border bg-card rounded-xl p-3 mb-1 text-foreground h-20 font-medium"
                style={{ textAlignVertical: "top" }}
              />

              {errors._root ? (
                <Text className="text-xs text-destructive mb-2 mt-1 font-medium">
                  {errors._root}
                </Text>
              ) : (
                <Box className="mb-2" />
              )}
            </ScrollView>

            <HStack className="gap-x-2 mt-4">
              <TouchableOpacity
                onPress={() => {
                  setModalOpen(false);
                  resetForm();
                }}
                className="flex-1 py-3.5 rounded-xl items-center border border-border bg-card"
              >
                <Text className="text-sm font-bold text-foreground">
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSubmit}
                disabled={submit.isPending}
                className="flex-1 py-3.5 rounded-xl items-center bg-foreground border border-border"
              >
                <Text className="text-sm font-bold text-background">
                  {submit.isPending ? "Submitting..." : "Submit for Approval"}
                </Text>
              </TouchableOpacity>
            </HStack>
          </Box>
        </Box>
      </Modal>

      {/* Dynamic Native Custom Variant Select Picker */}
      <Modal
        visible={!!pickerFor}
        animationType="slide"
        transparent
        onRequestClose={() => setPickerFor(null)}
      >
        <Box className="flex-1 justify-end bg-black/50">
          <Box className="bg-background rounded-t-3xl p-5 max-h-[70%] border-t border-border/40">
            <Heading className="text-base font-bold mb-4 text-foreground font-poppins">
              {pickerFor === "mode"
                ? "Select Payment Mode"
                : pickerFor === "paidFor"
                  ? "Select Category"
                  : "Select Field Manager"}
            </Heading>
            <ScrollView showsVerticalScrollIndicator={false}>
              <VStack space="sm" className="gap-y-2 pb-4">
                {pickerFor === "transferTo" ? (
                  transferTargets.length === 0 ? (
                    <Text className="text-sm text-muted-foreground text-center py-6 font-medium">
                      No other active field managers available
                    </Text>
                  ) : (
                    transferTargets.map((fm: any) => (
                      <TouchableOpacity
                        key={fm.id}
                        onPress={() => {
                          setForm((f) => ({
                            ...f,
                            transferToFieldManagerId: fm.id,
                            receiver: fm.fullName,
                          }));
                          setPickerFor(null);
                        }}
                        className="p-4 border border-border rounded-xl bg-card shadow-sm"
                      >
                        <Text className="text-sm font-bold text-foreground">
                          {fm.fullName}
                        </Text>
                        <Text className="text-xs text-muted-foreground font-medium mt-0.5">
                          @{fm.userName}
                        </Text>
                      </TouchableOpacity>
                    ))
                  )
                ) : (
                  (pickerFor === "mode" ? MODE_OPTIONS : PAID_FOR_OPTIONS).map(
                    (opt) => (
                      <TouchableOpacity
                        key={opt.value}
                        onPress={() => {
                          if (pickerFor === "mode") {
                            setForm((f) => ({ ...f, mode: opt.value as any }));
                          } else {
                            setForm((f) => ({
                              ...f,
                              paidFor: opt.value as any,
                              transferToFieldManagerId:
                                opt.value === "TRANSFER"
                                  ? f.transferToFieldManagerId
                                  : "",
                            }));
                          }
                          setPickerFor(null);
                        }}
                        className="p-4 border border-border rounded-xl bg-card shadow-sm"
                      >
                        <Text className="text-sm font-bold text-foreground">
                          {opt.label}
                        </Text>
                      </TouchableOpacity>
                    ),
                  )
                )}
              </VStack>
            </ScrollView>
          </Box>
        </Box>
      </Modal>
    </Box>
  );
}
