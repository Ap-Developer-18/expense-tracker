import { useAuth } from "@/auth";
import { Box } from "@/components/ui/box";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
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
    transferToFieldManagerId: z.string().optional(),
  })
  .refine(
    (data) => data.paidFor !== "TRANSFER" || !!data.transferToFieldManagerId,
    {
      message: "Select a field manager to transfer to",
      path: ["transferToFieldManagerId"],
    },
  );

const getPaidForLabel = (value: string) => {
  return PAID_FOR_OPTIONS.find((item) => item.value === value)?.label ?? value;
};

function statusColor(status: string) {
  if (status === "APPROVED") return "text-green-600 bg-green-100";
  if (status === "REJECTED") return "text-red-600 bg-red-100";
  if (status === "PARTIALLY_APPROVED") return "text-amber-600 bg-amber-100";
  return "text-muted-foreground bg-muted";
}

function transferStatusColor(status: string) {
  if (status === "ACCEPTED") return "text-green-600 bg-green-100";
  if (status === "REJECTED") return "text-red-600 bg-red-100";
  return "text-amber-600 bg-amber-100";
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

  // Incoming transfers (accepted ones credit this FM's Reimbursed for
  // this project — see stats calculation below)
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

  // Project-specific totals from this FM's own submitted expenses.
  // Accepted TRANSFER expenses are excluded — the cash/due moved to the
  // receiving FM, so it shouldn't count in the sender's own stats anymore.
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

  // Accepted incoming transfers scoped to THIS project — the full
  // transferred amount credits straight into Reimbursed, no due-cap.
  // If it exceeds this project's Approved amount, the balance goes
  // negative and flips to "Payable" (red) below — it self-corrects as
  // new expenses get approved for this FM on this project.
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
            ? payload.transferToFieldManagerId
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
      <HStack className="items-center gap-x-3 mb-5 border-b border-border pb-4">
        <TouchableOpacity
          onPress={() => router.back()}
          className="p-2 bg-secondary rounded-xl border border-border"
        >
          <ArrowLeft size={16} color="rgb(var(--foreground))" />
        </TouchableOpacity>
        <Heading className="text-lg font-bold text-foreground">
          Project Expenses
        </Heading>
      </HStack>

      {/* Summary card — mirrors the AM-side card, but perspective flipped:
          AM's "Payable" = this FM's "Receivable", and vice versa when
          the balance goes negative (advance/excess transfer scenario). */}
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

      {assignment && !canSubmitExpenses ? (
        <Box className="bg-muted border border-border rounded-xl p-3 mb-4">
          <Text className="text-xs text-muted-foreground text-center">
            You are no longer active on this project. You can view past
            expenses, but new expenses can't be submitted.
          </Text>
        </Box>
      ) : null}

      {isLoading ? (
        <Box className="flex-1 items-center justify-center">
          <ActivityIndicator color="rgb(var(--primary))" />
        </Box>
      ) : !expenses || expenses.length === 0 ? (
        <Box className="flex-1 items-center justify-center">
          <Text className="text-sm text-muted-foreground">
            No expenses submitted yet
          </Text>
        </Box>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          <VStack space="md" className="gap-y-2.5">
            {expenses.map((expense: any) => (
              <Box
                key={expense.id}
                className="w-full bg-card border border-border p-4 rounded-2xl"
              >
                <HStack className="justify-between items-start mb-1">
                  <Text className="text-sm font-bold">
                    ₹{expense.submittedAmount}
                  </Text>
                  <Box
                    className={`px-2 py-1 rounded-md ${statusColor(expense.status)}`}
                  >
                    <Text className="text-[10px] font-bold uppercase">
                      {expense.status.replace("_", " ")}
                    </Text>
                  </Box>
                </HStack>

                <Text className="text-xs text-muted-foreground mb-1">
                  {expense.mode?.replace("_", " ")} · Paid to {expense.receiver}{" "}
                  · {getPaidForLabel(expense.paidFor)}
                </Text>
                {expense.paidFor === "TRANSFER" ? (
                  <Box className="bg-muted rounded-lg p-2 mb-1">
                    <HStack className="items-center gap-x-1">
                      <Send size={12} color="rgb(var(--muted-foreground))" />
                      <Text className="text-xs text-muted-foreground">
                        To {expense.transferToFieldManager?.fullName}
                      </Text>
                    </HStack>
                    <Box
                      className={`self-start px-1.5 py-0.5 rounded-md mt-1 ${transferStatusColor(
                        expense.transferStatus,
                      )}`}
                    >
                      <Text className="text-[10px] font-bold uppercase">
                        {expense.transferStatus === "PENDING"
                          ? "Waiting for acceptance"
                          : expense.transferStatus}
                      </Text>
                    </Box>
                  </Box>
                ) : null}

                {expense.description ? (
                  <Text className="text-xs text-muted-foreground mb-1">
                    {expense.description}
                  </Text>
                ) : null}

                <Text className="text-[11px] text-muted-foreground">
                  {new Date(expense.expenseDate).toLocaleDateString()}
                </Text>

                {expense.status !== "PENDING" && (
                  <Text className="text-xs text-muted-foreground mt-1">
                    Approved ₹{expense.approvedAmount ?? 0} · Reimbursed ₹
                    {expense.reimbursedAmount}
                  </Text>
                )}
              </Box>
            ))}
          </VStack>
        </ScrollView>
      )}

      {canSubmitExpenses && (
        <TouchableOpacity
          onPress={() => setModalOpen(true)}
          className="absolute bottom-6 right-6 size-14 bg-primary rounded-2xl items-center justify-center shadow-lg"
        >
          <Plus size={24} color="white" />
        </TouchableOpacity>
      )}

      {/* New Expense Modal */}
      <Modal visible={modalOpen} animationType="slide" transparent>
        <Box className="flex-1 justify-end bg-black/40">
          <Box className="bg-background rounded-t-3xl p-5 max-h-[85%]">
            <Heading className="text-base font-bold mb-4">
              Submit New Expense
            </Heading>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text className="text-xs text-muted-foreground mb-1">Amount</Text>
              <TextInput
                value={form.submittedAmount}
                onChangeText={(v) =>
                  setForm((f) => ({ ...f, submittedAmount: v }))
                }
                keyboardType="numeric"
                placeholder="e.g. 5000"
                className="border border-border rounded-xl p-3 mb-1 text-foreground"
              />
              {errors.submittedAmount ? (
                <Text className="text-xs text-destructive mb-2">
                  {errors.submittedAmount}
                </Text>
              ) : (
                <Box className="mb-2" />
              )}

              <Text className="text-xs text-muted-foreground mb-1">Date</Text>
              <HStack className="gap-x-2 mb-1">
                {dateOptions.map((opt) => (
                  <TouchableOpacity
                    key={opt.value}
                    onPress={() =>
                      setForm((f) => ({ ...f, expenseDate: opt.value }))
                    }
                    className={`flex-1 py-2.5 rounded-xl items-center border ${
                      form.expenseDate === opt.value
                        ? "bg-primary border-primary"
                        : "border-border"
                    }`}
                  >
                    <Text
                      className={`text-xs font-semibold ${
                        form.expenseDate === opt.value
                          ? "text-white"
                          : "text-muted-foreground"
                      }`}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </HStack>
              <Box className="mb-2" />

              <Text className="text-xs text-muted-foreground mb-1">Mode</Text>
              <TouchableOpacity
                onPress={() => setPickerFor("mode")}
                className="border border-border rounded-xl p-3 mb-1 flex-row justify-between items-center"
              >
                <Text
                  className={
                    modeLabel
                      ? "text-foreground text-sm"
                      : "text-muted-foreground text-sm"
                  }
                >
                  {modeLabel || "Select payment mode"}
                </Text>
                <ChevronDown size={16} color="rgb(var(--muted-foreground))" />
              </TouchableOpacity>
              {errors.mode ? (
                <Text className="text-xs text-destructive mb-2">
                  {errors.mode}
                </Text>
              ) : (
                <Box className="mb-2" />
              )}

              <Text className="text-xs text-muted-foreground mb-1">
                Paid For
              </Text>
              <TouchableOpacity
                onPress={() => setPickerFor("paidFor")}
                className="border border-border rounded-xl p-3 mb-1 flex-row justify-between items-center"
              >
                <Text
                  className={
                    paidForLabel
                      ? "text-foreground text-sm"
                      : "text-muted-foreground text-sm"
                  }
                >
                  {paidForLabel || "Select category"}
                </Text>
                <ChevronDown size={16} color="rgb(var(--muted-foreground))" />
              </TouchableOpacity>
              {errors.paidFor ? (
                <Text className="text-xs text-destructive mb-2">
                  {errors.paidFor}
                </Text>
              ) : (
                <Box className="mb-2" />
              )}

              {form.paidFor === "TRANSFER" ? (
                <>
                  <Text className="text-xs text-muted-foreground mb-1">
                    Transfer To
                  </Text>
                  <TouchableOpacity
                    onPress={() => setPickerFor("transferTo")}
                    className="border border-border rounded-xl p-3 mb-1 flex-row justify-between items-center"
                  >
                    <Text
                      className={
                        transferToLabel
                          ? "text-foreground text-sm"
                          : "text-muted-foreground text-sm"
                      }
                    >
                      {transferToLabel || "Select field manager"}
                    </Text>
                    <ChevronDown
                      size={16}
                      color="rgb(var(--muted-foreground))"
                    />
                  </TouchableOpacity>
                  {errors.transferToFieldManagerId ? (
                    <Text className="text-xs text-destructive mb-2">
                      {errors.transferToFieldManagerId}
                    </Text>
                  ) : (
                    <Box className="mb-2" />
                  )}
                </>
              ) : null}

              <Text className="text-xs text-muted-foreground mb-1">
                Paid To
              </Text>
              <TextInput
                value={form.receiver}
                onChangeText={(v) => setForm((f) => ({ ...f, receiver: v }))}
                placeholder="Name of receiver"
                className="border border-border rounded-xl p-3 mb-1 text-foreground"
              />
              {errors.receiver ? (
                <Text className="text-xs text-destructive mb-2">
                  {errors.receiver}
                </Text>
              ) : (
                <Box className="mb-2" />
              )}

              <Text className="text-xs text-muted-foreground mb-1">
                Details
              </Text>
              <TextInput
                value={form.description}
                onChangeText={(v) => setForm((f) => ({ ...f, description: v }))}
                placeholder="Any additional details (optional)"
                multiline
                numberOfLines={3}
                className="border border-border rounded-xl p-3 mb-1 text-foreground h-20"
                style={{ textAlignVertical: "top" }}
              />

              {errors._root ? (
                <Text className="text-xs text-destructive mb-2 mt-1">
                  {errors._root}
                </Text>
              ) : (
                <Box className="mb-2" />
              )}
            </ScrollView>

            <HStack className="gap-x-2 mt-3">
              <TouchableOpacity
                onPress={() => {
                  setModalOpen(false);
                  resetForm();
                }}
                className="flex-1 py-3 rounded-xl items-center border border-border"
              >
                <Text className="text-sm font-semibold">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSubmit}
                disabled={submit.isPending}
                className="flex-1 py-3 rounded-xl items-center bg-primary"
              >
                <Text className="text-sm font-semibold text-white">
                  {submit.isPending ? "Submitting..." : "Submit for Approval"}
                </Text>
              </TouchableOpacity>
            </HStack>
          </Box>
        </Box>
      </Modal>

      {/* Mode / Paid For / Transfer-To Picker */}
      <Modal
        visible={!!pickerFor}
        animationType="slide"
        transparent
        onRequestClose={() => setPickerFor(null)}
      >
        <Box className="flex-1 justify-end bg-black/40">
          <Box className="bg-background rounded-t-3xl p-5 max-h-[70%]">
            <Heading className="text-base font-bold mb-4">
              {pickerFor === "mode"
                ? "Select Payment Mode"
                : pickerFor === "paidFor"
                  ? "Select Category"
                  : "Select Field Manager"}
            </Heading>
            <ScrollView showsVerticalScrollIndicator={false}>
              <VStack space="sm" className="gap-y-2 pb-2">
                {pickerFor === "transferTo" ? (
                  transferTargets.length === 0 ? (
                    <Text className="text-sm text-muted-foreground text-center py-6">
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
                        className="p-4 border border-border rounded-xl bg-card"
                      >
                        <Text className="text-sm font-semibold text-foreground">
                          {fm.fullName}
                        </Text>
                        <Text className="text-xs text-muted-foreground">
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
                        className="p-4 border border-border rounded-xl bg-card"
                      >
                        <Text className="text-sm font-semibold text-foreground">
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
