import { apiClient } from "@/lib/api-client";
import {
  CreateExpensePayload,
  Expense,
  ReimburseFieldManagerPayload,
  ReimburseResult,
  RespondTransferPayload,
  ReviewExpensePayload,
  StatementFilters,
} from "@/types/expense";
import { Response } from "@/types/response";

export function createExpense(data: CreateExpensePayload): Response<Expense> {
  return apiClient.post<Expense>("/expenses", data).then((res) => res.data);
}

export function getMyExpenses(projectId?: string): Response<Expense[]> {
  return apiClient
    .get<Expense[]>("/expenses/my", {
      params: projectId ? { projectId } : {},
    })
    .then((res) => res.data);
}

export function getIncomingTransfers(): Response<Expense[]> {
  return apiClient
    .get<Expense[]>("/expenses/incoming-transfers")
    .then((res) => res.data);
}

export function respondToTransfer(
  id: string,
  data: RespondTransferPayload,
): Response<Expense> {
  return apiClient
    .patch<Expense>(`/expenses/${id}/transfer-response`, data)
    .then((res) => res.data);
}

export function getExpensesByProject(projectId: string): Response<Expense[]> {
  return apiClient
    .get<Expense[]>(`/expenses/project/${projectId}`)
    .then((res) => res.data);
}

export function reviewExpense(
  id: string,
  data: ReviewExpensePayload,
): Response<Expense> {
  return apiClient
    .patch<Expense>(`/expenses/${id}/review`, data)
    .then((res) => res.data);
}

export function getExpensesByFieldManager(
  fieldManagerId: string,
  projectId?: string,
): Response<Expense[]> {
  return apiClient
    .get<Expense[]>(`/expenses/field-manager/${fieldManagerId}`, {
      params: projectId ? { projectId } : {},
    })
    .then((res) => res.data);
}

// ── Reimburse a field manager (used by the "+" modal on the AM project
// screen) — applies the amount FIFO across that FM's oldest pending
// (approved, not-yet-fully-reimbursed) expenses on the backend.
export function reimburseFieldManager(
  projectId: string,
  data: ReimburseFieldManagerPayload,
): Response<ReimburseResult> {
  return apiClient
    .post<ReimburseResult>(`/expenses/project/${projectId}/reimburse`, data)
    .then((res) => res.data);
}

// ── Statement helpers ──────────────────────────────────────────────────

function buildStatementParams(filters: StatementFilters) {
  const params: Record<string, string> = {};
  if (filters.startDate) params.startDate = filters.startDate;
  if (filters.endDate) params.endDate = filters.endDate;
  if (filters.status) params.status = filters.status;
  if (filters.categories && filters.categories.length > 0) {
    params.categories = filters.categories.join(",");
  }
  return params;
}

// JSON preview of a filtered statement (for showing counts/totals before
// sharing the PDF).
export function getExpenseStatement(
  projectId: string,
  filters: StatementFilters,
): Response<Expense[]> {
  return apiClient
    .get<Expense[]>(`/expenses/project/${projectId}/statement`, {
      params: buildStatementParams(filters),
    })
    .then((res) => res.data);
}

// Downloads the PDF binary for a filtered statement (multi-expense
// summary). Returns the raw ArrayBuffer — the calling screen writes it
// to disk (expo-file-system) or triggers a browser download (web) and
// opens the native share sheet (expo-sharing) where available.
export function downloadStatementPdf(
  projectId: string,
  filters: StatementFilters,
): Promise<ArrayBuffer> {
  return apiClient
    .get(`/expenses/project/${projectId}/statement/pdf`, {
      params: buildStatementParams(filters),
      responseType: "arraybuffer",
    })
    .then((res) => res.data as ArrayBuffer);
}

// ── Single-expense bill ─────────────────────────────────────────────────

// Downloads the PDF bill for one specific expense (used by the download
// icon on each expense card).
export function downloadExpenseBillPdf(
  expenseId: string,
): Promise<ArrayBuffer> {
  return apiClient
    .get(`/expenses/${expenseId}/bill/pdf`, {
      responseType: "arraybuffer",
    })
    .then((res) => res.data as ArrayBuffer);
}
