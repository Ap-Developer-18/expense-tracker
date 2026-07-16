// modules/account-manager/project-detail.tsx
import { Box } from "@/components/ui/box";
import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { useThemeColor } from "@/lib/theme-colors";
import { getActiveFieldManagersForProject } from "@/server/assignment";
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
  if (status === "APPROVED") return "text-emerald-500 bg-secondary";
  if (status === "REJECTED") return "text-red-500 bg-secondary";
  if (status === "PARTIALLY_APPROVED") return "text-amber-500 bg-secondary";
  return "text-muted-foreground bg-muted";
}

function transferStatusColor(status: string) {
  if (status === "ACCEPTED") return "text-emerald-500 bg-secondary";
  if (status === "REJECTED") return "text-red-500 bg-secondary";
  return "text-amber-500 bg-secondary";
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

  // 1. Primary States (Humne inhen top order mein align kiya hai)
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

  // 2. Color Variable Hooks (Bina early returns ke directly top par stable call)
  const mutedForeground = useThemeColor("mutedForeground");
  const foregroundColor = useThemeColor("foreground");
  const backgroundColor = useThemeColor("background");

  // 3. Queries declarations (Direct top scope par run honi chahiye)
  const { data: expenses, isLoading: isExpensesLoading } = useQuery({
    queryKey: ["expenses-project", id],
    queryFn: () => getExpensesByProject(id),
  });

  const { data: projectFieldManagers, isLoading: isFmLoading } = useQuery({
    queryKey: ["project-active-field-managers", id],
    queryFn: () => getActiveFieldManagersForProject(id),
    enabled: !!id,
  });

  // 4. Calculations (Data availability check in line computations ke sath)
  const totals = useMemo(() => {
    return (expenses || []).reduce(
      (acc, e) => {
        acc.submitted += e.submittedAmount;
        acc.approved += e.approvedAmount || 0;
        acc.reimbursed += e.reimbursedAmount;
        return acc;
      },
      { submitted: 0, approved: 0, reimbursed: 0 },
    );
  }, [expenses]);

  const receivable = totals.approved - totals.reimbursed;

  // Active Field Managers mapping context
  const fmDues = useMemo(() => {
    const map = new Map<string, { id: string; name: string; due: number }>();

    (projectFieldManagers || []).forEach((fm: any) => {
      map.set(fm.id, {
        id: fm.id,
        name: fm.fullName,
        due: 0,
      });
    });

    (expenses || []).forEach((e) => {
      if (!e.fieldManager) return;
      const due = (e.approvedAmount ?? 0) - e.reimbursedAmount;
      const existing = map.get(e.fieldManagerId);
      if (existing) {
        existing.due += due;
      } else {
        map.set(e.fieldManagerId, {
          id: e.fieldManagerId,
          name: e.fieldManager.fullName,
          due: Math.max(0, due),
        });
      }
    });
    return Array.from(map.values());
  }, [expenses, projectFieldManagers]);

  // 5. Mutations declarations (All hook actions registered safe inside top scope)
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

  const downloadBill = useMutation({
    mutationFn: (expenseId: string) => downloadExpenseBillPdf(expenseId),
    onSuccess: async (buffer, expenseId) => {
      await savePdf(buffer, `bill-${expenseId.slice(0, 8)}.pdf`);
    },
    onError: () => {
      alert("Bill banane mein dikkat aayi. Dobara try karo.");
    },
  });

  // Action methods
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

  const resetStatementFilters = () => {
    setStartDate("");
    setEndDate("");
    setSelectedCategories([]);
  };

  // 6. Conditional rendering logic is safe after all hooks register!
  const isScreenLoading = isExpensesLoading || isFmLoading;

  return (
    <Box className="flex-1 bg-background">
      <HStack className="items-center justify-between mb-5 border-b border-border pb-4 pt-2">
        <HStack className="items-center gap-x-3">
          <TouchableOpacity
            onPress={() => router.push("/dashboard")}
            className="p-2 bg-card rounded-xl border border-border shadow-sm"
          >
            <ArrowLeft size={16} color={foregroundColor} />
          </TouchableOpacity>
          <Heading className="text-lg font-bold text-foreground font-poppins">
            Project Expenses
          </Heading>
        </HStack>
        <TouchableOpacity
          onPress={() => setStatementOpen(true)}
          className="p-2 bg-card rounded-xl border border-border shadow-sm"
        >
          <FileDown size={18} color={foregroundColor} />
        </TouchableOpacity>
      </HStack>

      <Box className="bg-card border border-border/70 rounded-2xl p-5 mb-5 shadow-sm">
        <HStack className="justify-between mb-4 border-b border-border/40 pb-3">
          <VStack>
            <Text className="text-xs font-semibold text-muted-foreground">
              Submitted
            </Text>
            <Text className="text-lg font-bold text-foreground mt-0.5">
              ₹{totals.submitted}
            </Text>
          </VStack>
          <VStack className="items-end">
            <Text className="text-xs font-semibold text-muted-foreground">
              Approved
            </Text>
            <Text className="text-lg font-bold text-foreground mt-0.5">
              ₹{totals.approved}
            </Text>
          </VStack>
        </HStack>
        <HStack className="justify-between items-center">
          <VStack>
            <HStack className="items-center gap-x-1.5">
              <Text className="text-xs font-semibold text-muted-foreground">
                Reimbursed
              </Text>
              <TouchableOpacity
                onPress={() => setReimburseOpen(true)}
                className="size-5 rounded-full bg-foreground items-center justify-center border border-border"
              >
                <Plus size={12} color={backgroundColor} />
              </TouchableOpacity>
            </HStack>
            <Text className="text-lg font-bold text-foreground mt-1">
              ₹{totals.reimbursed}
            </Text>
          </VStack>
          <VStack className="items-end">
            <Text className="text-xs font-semibold text-muted-foreground">
              {receivable < 0 ? "Receivable" : "Payable"}
            </Text>
            <Text
              className={`text-lg font-bold mt-1 ${
                receivable < 0 ? "text-red-500" : "text-emerald-500"
              }`}
            >
              ₹{Math.abs(receivable)}
            </Text>
          </VStack>
        </HStack>
      </Box>

      {isScreenLoading ? (
        <Box className="flex-1 items-center justify-center py-6">
          <ActivityIndicator className="text-foreground" />
        </Box>
      ) : !expenses || expenses.length === 0 ? (
        <Box className="flex-1 items-center justify-center py-12">
          <Text className="text-sm text-muted-foreground font-medium">
            There is no expense submitted.
          </Text>
        </Box>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          <VStack space="md" className="gap-y-2.5 pb-24">
            {expenses.map((expense) => {
              const isTransfer = expense.paidFor === "TRANSFER";
              const transferBlocked =
                isTransfer && expense.transferStatus !== "ACCEPTED";
              const isApproving = approvingId === expense.id;

              return (
                <Box
                  key={expense.id}
                  className="w-full bg-card border border-border/70 p-4 rounded-2xl shadow-sm"
                >
                  <HStack className="justify-between items-start mb-2.5">
                    <VStack className="flex-1">
                      <Text className="text-sm font-bold text-foreground font-poppins">
                        {expense.fieldManager?.fullName}
                      </Text>
                      <Text className="text-xs text-muted-foreground font-medium mt-0.5">
                        {new Date(expense.expenseDate).toLocaleDateString()}
                      </Text>
                    </VStack>
                    <HStack className="items-center gap-x-2">
                      <Box
                        className={`px-2 py-0.5 rounded-md ${statusColor(expense.status)}`}
                      >
                        <Text className="text-[9px] font-bold uppercase tracking-wider">
                          {expense.status.replace("_", " ")}
                        </Text>
                      </Box>
                      <TouchableOpacity
                        onPress={() => downloadBill.mutate(expense.id)}
                        disabled={
                          downloadBill.isPending &&
                          downloadBill.variables === expense.id
                        }
                        className="p-1.5 bg-secondary rounded-md border border-border/40"
                      >
                        <FileDown size={13} color={mutedForeground} />
                      </TouchableOpacity>
                    </HStack>
                  </HStack>

                  {isTransfer ? (
                    <Box className="bg-background/80 border border-border/40 rounded-xl p-3 mb-2.5">
                      <HStack className="items-center gap-x-1.5 mb-1.5">
                        <Send size={12} color={mutedForeground} />
                        <Text className="text-xs text-foreground font-semibold">
                          Transfer to {expense.transferToFieldManager?.fullName}
                        </Text>
                      </HStack>
                      <Box
                        className={`self-start px-2 py-0.5 rounded-md ${transferStatusColor(
                          expense.transferStatus || "PENDING",
                        )}`}
                      >
                        <Text className="text-[9px] font-bold uppercase tracking-wider">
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
                    <Text className="text-xs text-foreground/90 my-1 bg-background/40 p-2 rounded-lg border border-border/30">
                      {expense.description}
                    </Text>
                  ) : null}

                  <Text className="text-sm font-bold text-foreground mb-2 mt-1">
                    ₹{expense.submittedAmount} submitted
                  </Text>

                  {expense.status === "PENDING" && (
                    <VStack className="mt-2 pt-2.5 border-t border-border/30">
                      {transferBlocked ? (
                        <Box className="bg-background border border-border/40 rounded-xl py-2 px-3 items-center">
                          <Text className="text-xs text-muted-foreground text-center font-semibold">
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
                            className="flex-1 border border-border bg-background rounded-xl px-3 py-2.5 text-foreground text-sm font-medium"
                          />
                          <TouchableOpacity
                            onPress={() => confirmApprove(expense)}
                            disabled={review.isPending}
                            className="bg-foreground w-11 h-11 rounded-xl items-center justify-center border border-border"
                          >
                            <Check size={16} color={backgroundColor} />
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={() => {
                              setApprovingId(null);
                              setApprovedAmount("");
                            }}
                            className="bg-secondary w-11 h-11 rounded-xl items-center justify-center border border-border"
                          >
                            <X size={16} color={foregroundColor} />
                          </TouchableOpacity>
                        </HStack>
                      ) : (
                        <TouchableOpacity
                          onPress={() => openApprove(expense)}
                          className="bg-foreground py-2.5 rounded-xl items-center flex-row justify-center gap-x-1.5 border border-border"
                        >
                          <Check size={14} color={backgroundColor} />
                          <Text className="text-background text-xs font-bold">
                            Approve
                          </Text>
                        </TouchableOpacity>
                      )}
                    </VStack>
                  )}
                </Box>
              );
            })}
          </VStack>
        </ScrollView>
      )}

      {/* Reimburse Sheet */}
      <Modal visible={reimburseOpen} animationType="slide" transparent>
        <Box className="flex-1 justify-end bg-black/50">
          <Box className="bg-background rounded-t-3xl p-5 border-t border-border/40 max-h-[80%]">
            <Heading className="text-base font-bold mb-4 text-foreground font-poppins">
              Reimburse Field Manager
            </Heading>

            {fmDues.length === 0 ? (
              <Text className="text-sm text-muted-foreground mb-4 font-medium py-4 text-center">
                No due pending from field manager.
              </Text>
            ) : (
              <ScrollView
                showsVerticalScrollIndicator={false}
                className="max-h-48 mb-4"
              >
                <VStack className="gap-y-2 pb-2">
                  {fmDues.map((fm) => (
                    <TouchableOpacity
                      key={fm.id}
                      onPress={() => setReimburseFmId(fm.id)}
                      className={`flex-row justify-between items-center p-3.5 rounded-xl border ${
                        reimburseFmId === fm.id
                          ? "border-foreground bg-secondary"
                          : "border-border bg-card"
                      }`}
                    >
                      <Text className="text-sm font-bold text-foreground">
                        {fm.name}
                      </Text>
                      <Text className="text-xs text-muted-foreground font-bold">
                        Due ₹{fm.due}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </VStack>
              </ScrollView>
            )}

            <Text className="text-xs font-bold text-muted-foreground mb-1.5 uppercase tracking-wider">
              Amount
            </Text>
            <TextInput
              value={reimburseAmount}
              onChangeText={setReimburseAmount}
              keyboardType="numeric"
              placeholder="e.g. 5000"
              placeholderTextColor={mutedForeground}
              className="border border-border bg-card rounded-xl p-3 mb-5 text-foreground font-medium"
            />

            <HStack className="gap-x-2">
              <TouchableOpacity
                onPress={() => {
                  setReimburseOpen(false);
                  setReimburseFmId(null);
                  setReimburseAmount("");
                }}
                className="flex-1 py-3.5 rounded-xl items-center border border-border bg-card"
              >
                <Text className="text-sm font-bold text-foreground">
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => reimburse.mutate()}
                disabled={
                  !reimburseFmId ||
                  !reimburseAmount ||
                  Number(reimburseAmount) <= 0 ||
                  reimburse.isPending
                }
                className="flex-1 py-3.5 rounded-xl items-center bg-foreground border border-border disabled:opacity-50"
              >
                <Text className="text-sm font-bold text-background">
                  {reimburse.isPending ? "Sending..." : "Confirm"}
                </Text>
              </TouchableOpacity>
            </HStack>
          </Box>
        </Box>
      </Modal>

      {/* PDF Generation Filter Sheet */}
      <Modal visible={statementOpen} animationType="slide" transparent>
        <Box className="flex-1 justify-end bg-black/50">
          <Box className="bg-background rounded-t-3xl p-5 max-h-[85%] border-t border-border/40">
            <Heading className="text-base font-bold mb-4 text-foreground font-poppins">
              Share Statement as PDF
            </Heading>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text className="text-xs font-bold text-muted-foreground mb-1.5 uppercase tracking-wider">
                Date Range
              </Text>
              <HStack className="gap-x-2 mb-1">
                <TouchableOpacity
                  onPress={() => setDatePickerFor("start")}
                  className="flex-1 border border-border bg-card rounded-xl p-3 flex-row justify-between items-center"
                >
                  <Text
                    className={
                      startDate
                        ? "text-foreground text-sm font-medium"
                        : "text-muted-foreground text-sm font-medium"
                    }
                  >
                    {startDate || "From"}
                  </Text>
                  <ChevronDown size={14} color={mutedForeground} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setDatePickerFor("end")}
                  className="flex-1 border border-border bg-card rounded-xl p-3 flex-row justify-between items-center"
                >
                  <Text
                    className={
                      endDate
                        ? "text-foreground text-sm font-medium"
                        : "text-muted-foreground text-sm font-medium"
                    }
                  >
                    {endDate || "To"}
                  </Text>
                  <ChevronDown size={14} color={mutedForeground} />
                </TouchableOpacity>
              </HStack>
              <Box className="mb-4" />

              <Text className="text-xs font-bold text-muted-foreground mb-2 uppercase tracking-wider">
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
                      className={`flex-row justify-between items-center p-3.5 rounded-xl border ${
                        active
                          ? "border-foreground bg-secondary"
                          : "border-border bg-card"
                      }`}
                    >
                      <Text className="text-sm font-bold text-foreground">
                        {cat.label}
                      </Text>
                      {active ? (
                        <Check size={16} color={foregroundColor} />
                      ) : null}
                    </TouchableOpacity>
                  );
                })}
              </VStack>

              {selectedCategories.length > 0 || startDate || endDate ? (
                <TouchableOpacity
                  onPress={resetStatementFilters}
                  className="mb-4 py-2"
                >
                  <Text className="text-xs text-foreground font-bold text-center underline">
                    Clear filters
                  </Text>
                </TouchableOpacity>
              ) : null}
            </ScrollView>

            <HStack className="gap-x-2 mt-4">
              <TouchableOpacity
                onPress={() => setStatementOpen(false)}
                className="flex-1 py-3.5 rounded-xl items-center border border-border bg-card"
              >
                <Text className="text-sm font-bold text-foreground">
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => sharePdf.mutate()}
                disabled={sharePdf.isPending}
                className="flex-1 py-3.5 rounded-xl items-center bg-foreground border border-border disabled:opacity-50 flex-row justify-center gap-x-1.5"
              >
                <FileDown size={14} color={backgroundColor} />
                <Text className="text-sm font-bold text-background">
                  {sharePdf.isPending ? "Generating..." : "Download PDF"}
                </Text>
              </TouchableOpacity>
            </HStack>
          </Box>
        </Box>
      </Modal>

      {/* Date Picker Sheet */}
      <Modal
        visible={!!datePickerFor}
        animationType="slide"
        transparent
        onRequestClose={() => setDatePickerFor(null)}
      >
        <Box className="flex-1 justify-end bg-black/50">
          <Box className="bg-background rounded-t-3xl p-5 border-t border-border/40">
            <Heading className="text-base font-bold mb-4 text-foreground font-poppins">
              Select {datePickerFor === "start" ? "Start" : "End"} Date
            </Heading>
            <TextInput
              placeholder="YYYY-MM-DD"
              placeholderTextColor={mutedForeground}
              defaultValue={datePickerFor === "start" ? startDate : endDate}
              onChangeText={(v) => {
                if (datePickerFor === "start") setStartDate(v);
                else setEndDate(v);
              }}
              className="border border-border bg-card rounded-xl p-3 mb-5 text-foreground font-medium"
            />
            <HStack className="gap-x-2">
              <TouchableOpacity
                onPress={() => {
                  if (datePickerFor === "start")
                    setStartDate(toISODate(new Date()));
                  else setEndDate(toISODate(new Date()));
                }}
                className="flex-1 py-3.5 rounded-xl items-center border border-border bg-card"
              >
                <Text className="text-sm font-bold text-foreground">Today</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setDatePickerFor(null)}
                className="flex-1 py-3.5 rounded-xl items-center bg-foreground border border-border"
              >
                <Text className="text-sm font-bold text-background">Done</Text>
              </TouchableOpacity>
            </HStack>
          </Box>
        </Box>
      </Modal>
    </Box>
  );
}
