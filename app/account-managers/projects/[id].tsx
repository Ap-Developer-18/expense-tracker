import { Box } from "@/components/ui/box";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import {
  downloadExpenseBillPdf,
  downloadStatementPdf,
  getExpensesByProject,
  reimburseFieldManager,
  reviewExpense,
} from "@/server/expense";
import { Expense, PaidForCategory, StatementFilters } from "@/types/expense";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  FileDown,
  Plus,
  Send,
  X,
} from "lucide-react-native";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Platform,
  ScrollView,
  TextInput,
  TouchableOpacity,
} from "react-native";

const CATEGORY_OPTIONS: { value: PaidForCategory; label: string }[] = [
  { value: "MISCELLANEOUS", label: "Futkar Kharch" },
  { value: "TRAVEL", label: "Yatra Kharch" },
  { value: "PURCHASE", label: "Futkar Khareed" },
  { value: "GST_INVOICE", label: "Gst Invoice" },
  { value: "STAFF_PAYMENT", label: "Payment to Staff" },
  { value: "TRANSFER", label: "Transfer to Staff" },
  { value: "RETURN_TO_FIRM", label: "Returns to Firm" },
];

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

async function savePdf(buffer: ArrayBuffer, filename: string) {
  if (Platform.OS === "web") {
    const blob = new Blob([buffer], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    return;
  }

  try {
    const FileSystem = require("expo-file-system");
    const Sharing = require("expo-sharing");

    const path = `${FileSystem.cacheDirectory}${filename}`;
    const base64 = arrayBufferToBase64(buffer);
    await FileSystem.writeAsStringAsync(path, base64, {
      encoding: FileSystem.EncodingType.Base64,
    });
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(path, { mimeType: "application/pdf" });
    }
  } catch {
    alert(
      "PDF share is not set up on this device yet. Please run: npx expo install expo-file-system expo-sharing",
    );
  }
}

function arrayBufferToBase64(buffer: ArrayBuffer) {
  let binary = "";
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export default function AccountManagerProjectDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const queryClient = useQueryClient();
  const router = useRouter();

  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [approvedAmount, setApprovedAmount] = useState("");

  const [reimburseOpen, setReimburseOpen] = useState(false);
  const [reimburseFmId, setReimburseFmId] = useState<string | null>(null);
  const [reimburseAmount, setReimburseAmount] = useState("");

  const [statementOpen, setStatementOpen] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<
    PaidForCategory[]
  >([]);
  const [datePickerFor, setDatePickerFor] = useState<"start" | "end" | null>(
    null,
  );

  const { data: expenses, isLoading } = useQuery({
    queryKey: ["expenses-project", id],
    queryFn: () => getExpensesByProject(id),
  });

  const totals = (expenses || []).reduce(
    (acc, e) => {
      acc.submitted += e.submittedAmount;
      acc.approved += e.approvedAmount || 0;
      acc.reimbursed += e.reimbursedAmount;
      return acc;
    },
    { submitted: 0, approved: 0, reimbursed: 0 },
  );
  const receivable = totals.approved - totals.reimbursed;

  const fmDues = useMemo(() => {
    const map = new Map<string, { id: string; name: string; due: number }>();

    (expenses || []).forEach((e) => {
      const due = (e.approvedAmount ?? 0) - e.reimbursedAmount;
      if (due <= 0 || !e.fieldManager) return;
      const existing = map.get(e.fieldManagerId);
      if (existing) {
        existing.due += due;
      } else {
        map.set(e.fieldManagerId, {
          id: e.fieldManagerId,
          name: e.fieldManager.fullName,
          due,
        });
      }
    });
    return Array.from(map.values());
  }, [expenses]);

  const review = useMutation({
    mutationFn: ({
      expenseId,
      status,
      approved,
    }: {
      expenseId: string;
      status: "APPROVED" | "PARTIALLY_APPROVED";
      approved: number;
    }) =>
      reviewExpense(expenseId, {
        status,
        approvedAmount: approved,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses-project", id] });
      setApprovingId(null);
      setApprovedAmount("");
    },
  });

  const reimburse = useMutation({
    mutationFn: () =>
      reimburseFieldManager(id, {
        fieldManagerId: reimburseFmId as string,
        amount: Number(reimburseAmount),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses-project", id] });
      setReimburseOpen(false);
      setReimburseFmId(null);
      setReimburseAmount("");
    },
  });

  const sharePdf = useMutation({
    mutationFn: () => {
      const filters: StatementFilters = {
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        categories:
          selectedCategories.length > 0 ? selectedCategories : undefined,
      };
      return downloadStatementPdf(id, filters);
    },
    onSuccess: async (buffer) => {
      const filename = `statement-${Date.now()}.pdf`;
      await savePdf(buffer, filename);
      setStatementOpen(false);
    },
    onError: () => {
      alert("PDF banane mein dikkat aayi. Dobara try karo.");
    },
  });

  const openApprove = (expense: Expense) => {
    setApprovingId(expense.id);
    setApprovedAmount(String(expense.submittedAmount));
  };

  const confirmApprove = (expense: Expense) => {
    const approved = Number(approvedAmount);
    const status =
      approved >= expense.submittedAmount ? "APPROVED" : "PARTIALLY_APPROVED";
    review.mutate({ expenseId: expense.id, status, approved });
  };

  const toggleCategory = (cat: PaidForCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
    );
  };

  const downloadBill = useMutation({
    mutationFn: (expenseId: string) => downloadExpenseBillPdf(expenseId),
    onSuccess: async (buffer, expenseId) => {
      await savePdf(buffer, `bill-${expenseId.slice(0, 8)}.pdf`);
    },
    onError: () => {
      alert("Bill banane mein dikkat aayi. Dobara try karo.");
    },
  });

  const resetStatementFilters = () => {
    setStartDate("");
    setEndDate("");
    setSelectedCategories([]);
  };

  return (
    <Box className="flex-1 bg-background">
      <HStack className="items-center justify-between mb-4 border-b border-border pb-4">
        <HStack className="items-center gap-x-3">
          <TouchableOpacity
            onPress={() => router.push("/dashboard")}
            className="p-2 bg-secondary rounded-xl border border-border"
          >
            <ArrowLeft size={16} color="rgb(var(--foreground))" />
          </TouchableOpacity>
          <Heading className="text-lg font-bold text-foreground">
            Project Expenses
          </Heading>
        </HStack>
        <TouchableOpacity
          onPress={() => setStatementOpen(true)}
          className="p-2 bg-secondary rounded-xl border border-border"
        >
          <FileDown size={18} color="rgb(var(--foreground))" />
        </TouchableOpacity>
      </HStack>

      <Box className="bg-card border border-border rounded-2xl p-5 mb-5">
        <HStack className="justify-between mb-3">
          <VStack>
            <Text className="text-xs text-muted-foreground">Submitted</Text>
            <Text className="text-base font-bold">₹{totals.submitted}</Text>
          </VStack>
          <VStack>
            <Text className="text-xs text-muted-foreground">Approved</Text>
            <Text className="text-base font-bold">₹{totals.approved}</Text>
          </VStack>
        </HStack>
        <HStack className="justify-between items-center">
          <VStack>
            <HStack className="items-center gap-x-1.5">
              <Text className="text-xs text-muted-foreground">Reimbursed</Text>
              <TouchableOpacity
                onPress={() => setReimburseOpen(true)}
                className="w-4 h-4 rounded-full bg-primary items-center justify-center"
              >
                <Plus size={10} color="white" />
              </TouchableOpacity>
            </HStack>
            <Text className="text-base font-bold">₹{totals.reimbursed}</Text>
          </VStack>
          <VStack>
            <Text className="text-xs text-muted-foreground">
              {receivable < 0 ? "Receivable" : "Payable"}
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

      {isLoading ? (
        <Box className="flex-1 items-center justify-center">
          <ActivityIndicator color="rgb(var(--primary))" />
        </Box>
      ) : !expenses || expenses.length === 0 ? (
        <Box className="flex-1 items-center justify-center">
          <Text className="text-sm text-muted-foreground">
            There is no expense submitted.
          </Text>
        </Box>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          <VStack space="md" className="gap-y-2.5">
            {expenses.map((expense) => {
              const isTransfer = expense.paidFor === "TRANSFER";
              const transferBlocked =
                isTransfer && expense.transferStatus !== "ACCEPTED";
              const isApproving = approvingId === expense.id;

              return (
                <Box
                  key={expense.id}
                  className="w-full bg-card border border-border p-4 rounded-2xl"
                >
                  <HStack className="justify-between items-start mb-2">
                    <VStack className="flex-1">
                      <Text className="text-sm font-semibold text-foreground">
                        {expense.fieldManager?.fullName}
                      </Text>
                      <Text className="text-xs text-muted-foreground">
                        {new Date(expense.expenseDate).toLocaleDateString()}
                      </Text>
                    </VStack>
                    <HStack className="items-center gap-x-2">
                      <Box
                        className={`px-2 py-1 rounded-md ${statusColor(expense.status)}`}
                      >
                        <Text className="text-[10px] font-bold uppercase">
                          {expense.status.replace("_", " ")}
                        </Text>
                      </Box>
                      <TouchableOpacity
                        onPress={() => downloadBill.mutate(expense.id)}
                        disabled={
                          downloadBill.isPending &&
                          downloadBill.variables === expense.id
                        }
                        className="p-1.5 bg-secondary rounded-md border border-border"
                      >
                        <FileDown
                          size={13}
                          color="rgb(var(--muted-foreground))"
                        />
                      </TouchableOpacity>
                    </HStack>
                  </HStack>

                  {isTransfer ? (
                    <Box className="bg-muted rounded-lg p-2 mb-2">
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
                            ? "Waiting for FM to accept"
                            : expense.transferStatus === "ACCEPTED"
                              ? `Accepted by ${expense.transferToFieldManager?.userName}`
                              : "Rejected by FM"}
                        </Text>
                      </Box>
                    </Box>
                  ) : null}

                  {expense.description ? (
                    <Text className="text-xs text-muted-foreground mb-2">
                      {expense.description}
                    </Text>
                  ) : null}

                  <Text className="text-sm font-bold mb-3">
                    ₹{expense.submittedAmount} submitted
                  </Text>

                  {expense.status === "PENDING" && (
                    <>
                      {transferBlocked ? (
                        <Box className="bg-muted rounded-lg py-2 items-center">
                          <Text className="text-xs text-muted-foreground">
                            {expense.transferStatus === "REJECTED"
                              ? "Field manager rejected this transfer"
                              : "Waiting for field manager to accept before you can approve"}
                          </Text>
                        </Box>
                      ) : isApproving ? (
                        <HStack className="gap-x-2 items-center">
                          <TextInput
                            value={approvedAmount}
                            onChangeText={setApprovedAmount}
                            keyboardType="numeric"
                            autoFocus
                            className="flex-1 border border-border rounded-lg px-3 py-2 text-foreground text-sm"
                          />
                          <TouchableOpacity
                            onPress={() => confirmApprove(expense)}
                            disabled={review.isPending}
                            className="bg-primary w-10 h-10 rounded-lg items-center justify-center"
                          >
                            <Check size={16} color="white" />
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={() => {
                              setApprovingId(null);
                              setApprovedAmount("");
                            }}
                            className="bg-secondary w-10 h-10 rounded-lg items-center justify-center border border-border"
                          >
                            <X size={16} color="rgb(var(--foreground))" />
                          </TouchableOpacity>
                        </HStack>
                      ) : (
                        <TouchableOpacity
                          onPress={() => openApprove(expense)}
                          className="bg-primary py-2 rounded-lg items-center flex-row justify-center gap-x-1"
                        >
                          <Check size={14} color="white" />
                          <Text className="text-white text-xs font-semibold">
                            Approve
                          </Text>
                        </TouchableOpacity>
                      )}
                    </>
                  )}
                </Box>
              );
            })}
          </VStack>
        </ScrollView>
      )}

      <Modal visible={reimburseOpen} animationType="slide" transparent>
        <Box className="flex-1 justify-end bg-black/40">
          <Box className="bg-background rounded-t-3xl p-5">
            <Heading className="text-base font-bold mb-4">
              Reimburse Field Manager
            </Heading>

            {fmDues.length === 0 ? (
              <Text className="text-sm text-muted-foreground mb-4">
                No due pending from field manager.
              </Text>
            ) : (
              <VStack className="gap-y-2 mb-4">
                {fmDues.map((fm) => (
                  <TouchableOpacity
                    key={fm.id}
                    onPress={() => setReimburseFmId(fm.id)}
                    className={`flex-row justify-between items-center p-3 rounded-xl border ${
                      reimburseFmId === fm.id
                        ? "border-primary bg-primary/10"
                        : "border-border"
                    }`}
                  >
                    <Text className="text-sm font-semibold">{fm.name}</Text>
                    <Text className="text-sm text-muted-foreground">
                      Due ₹{fm.due}
                    </Text>
                  </TouchableOpacity>
                ))}
              </VStack>
            )}

            <Text className="text-xs text-muted-foreground mb-1">Amount</Text>
            <TextInput
              value={reimburseAmount}
              onChangeText={setReimburseAmount}
              keyboardType="numeric"
              placeholder="e.g. 5000"
              className="border border-border rounded-xl p-3 mb-4 text-foreground"
            />

            <HStack className="gap-x-2">
              <TouchableOpacity
                onPress={() => {
                  setReimburseOpen(false);
                  setReimburseFmId(null);
                  setReimburseAmount("");
                }}
                className="flex-1 py-3 rounded-xl items-center border border-border"
              >
                <Text className="text-sm font-semibold">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => reimburse.mutate()}
                disabled={
                  !reimburseFmId || !reimburseAmount || reimburse.isPending
                }
                className="flex-1 py-3 rounded-xl items-center bg-primary disabled:opacity-50"
              >
                <Text className="text-sm font-semibold text-white">
                  {reimburse.isPending ? "Sending..." : "Confirm"}
                </Text>
              </TouchableOpacity>
            </HStack>
          </Box>
        </Box>
      </Modal>

      <Modal visible={statementOpen} animationType="slide" transparent>
        <Box className="flex-1 justify-end bg-black/40">
          <Box className="bg-background rounded-t-3xl p-5 max-h-[85%]">
            <Heading className="text-base font-bold mb-4">
              Share Statement as PDF
            </Heading>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text className="text-xs text-muted-foreground mb-1">
                Date Range
              </Text>
              <HStack className="gap-x-2 mb-1">
                <TouchableOpacity
                  onPress={() => setDatePickerFor("start")}
                  className="flex-1 border border-border rounded-xl p-3 flex-row justify-between items-center"
                >
                  <Text
                    className={
                      startDate
                        ? "text-foreground text-sm"
                        : "text-muted-foreground text-sm"
                    }
                  >
                    {startDate || "From"}
                  </Text>
                  <ChevronDown size={14} color="rgb(var(--muted-foreground))" />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setDatePickerFor("end")}
                  className="flex-1 border border-border rounded-xl p-3 flex-row justify-between items-center"
                >
                  <Text
                    className={
                      endDate
                        ? "text-foreground text-sm"
                        : "text-muted-foreground text-sm"
                    }
                  >
                    {endDate || "To"}
                  </Text>
                  <ChevronDown size={14} color="rgb(var(--muted-foreground))" />
                </TouchableOpacity>
              </HStack>
              <Box className="mb-3" />

              <Text className="text-xs text-muted-foreground mb-2">
                Categories{" "}
                {selectedCategories.length === 0
                  ? "(all included)"
                  : `(${selectedCategories.length} selected)`}
              </Text>
              <VStack className="gap-y-2 mb-4">
                {CATEGORY_OPTIONS.map((cat) => {
                  const active = selectedCategories.includes(cat.value);
                  return (
                    <TouchableOpacity
                      key={cat.value}
                      onPress={() => toggleCategory(cat.value)}
                      className={`flex-row justify-between items-center p-3 rounded-xl border ${
                        active
                          ? "border-primary bg-primary/10"
                          : "border-border"
                      }`}
                    >
                      <Text className="text-sm font-medium text-foreground">
                        {cat.label}
                      </Text>
                      {active ? (
                        <Check size={16} color="rgb(var(--primary))" />
                      ) : null}
                    </TouchableOpacity>
                  );
                })}
              </VStack>

              {selectedCategories.length > 0 || startDate || endDate ? (
                <TouchableOpacity
                  onPress={resetStatementFilters}
                  className="mb-2"
                >
                  <Text className="text-xs text-primary font-semibold text-center">
                    Clear filters
                  </Text>
                </TouchableOpacity>
              ) : null}
            </ScrollView>

            <HStack className="gap-x-2 mt-3">
              <TouchableOpacity
                onPress={() => setStatementOpen(false)}
                className="flex-1 py-3 rounded-xl items-center border border-border"
              >
                <Text className="text-sm font-semibold">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => sharePdf.mutate()}
                disabled={sharePdf.isPending}
                className="flex-1 py-3 rounded-xl items-center bg-primary disabled:opacity-50 flex-row justify-center gap-x-1.5"
              >
                <FileDown size={14} color="white" />
                <Text className="text-sm font-semibold text-white">
                  {sharePdf.isPending ? "Generating..." : "Download PDF"}
                </Text>
              </TouchableOpacity>
            </HStack>
          </Box>
        </Box>
      </Modal>

      <Modal
        visible={!!datePickerFor}
        animationType="slide"
        transparent
        onRequestClose={() => setDatePickerFor(null)}
      >
        <Box className="flex-1 justify-end bg-black/40">
          <Box className="bg-background rounded-t-3xl p-5">
            <Heading className="text-base font-bold mb-4">
              Select {datePickerFor === "start" ? "Start" : "End"} Date
            </Heading>
            <TextInput
              placeholder="YYYY-MM-DD"
              defaultValue={datePickerFor === "start" ? startDate : endDate}
              onChangeText={(v) => {
                if (datePickerFor === "start") setStartDate(v);
                else setEndDate(v);
              }}
              className="border border-border rounded-xl p-3 mb-4 text-foreground"
            />
            <HStack className="gap-x-2">
              <TouchableOpacity
                onPress={() => {
                  if (datePickerFor === "start")
                    setStartDate(toISODate(new Date()));
                  else setEndDate(toISODate(new Date()));
                }}
                className="flex-1 py-3 rounded-xl items-center border border-border"
              >
                <Text className="text-sm font-semibold">Today</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setDatePickerFor(null)}
                className="flex-1 py-3 rounded-xl items-center bg-primary"
              >
                <Text className="text-sm font-semibold text-white">Done</Text>
              </TouchableOpacity>
            </HStack>
          </Box>
        </Box>
      </Modal>
    </Box>
  );
}
