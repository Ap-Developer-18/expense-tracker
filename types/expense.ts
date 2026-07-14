export type ExpenseStatus =
  | "PENDING"
  | "APPROVED"
  | "PARTIALLY_APPROVED"
  | "REJECTED";

export type ExpenseMode = "CASH" | "UPI" | "BANK_TRANSFER" | "CHEQUE" | "OTHER";

export type PaidForCategory =
  | "MISCELLANEOUS" // Futkar Kharch
  | "TRAVEL" // Yatra Kharch
  | "PURCHASE" // Futkar Khareed
  | "GST_INVOICE" // Gst Invoice
  | "STAFF_PAYMENT" // Payment to Staff
  | "TRANSFER" // Transfer to Staff
  | "RETURN_TO_FIRM"; // Returns to Firm

export type TransferStatus = "PENDING" | "ACCEPTED" | "REJECTED";

export interface Expense {
  id: string;
  projectId: string;
  fieldManagerId: string;
  submittedAmount: number;
  approvedAmount: number | null;
  reimbursedAmount: number;
  mode: ExpenseMode;
  receiver: string;
  paidFor: PaidForCategory;
  status: ExpenseStatus;
  description: string | null;
  expenseDate: string;
  createdAt: string;
  updatedAt: string;

  project?: { id: string; name: string; location: string; isActive: boolean };
  fieldManager?: { id: string; fullName: string; userName: string };
  reviewedByAccountManager?: {
    id: string;
    fullName: string;
    userName: string;
  } | null;

  // Transfer-specific — only populated when paidFor === "TRANSFER"
  transferToFieldManagerId?: string | null;
  transferToFieldManager?: {
    id: string;
    fullName: string;
    userName: string;
  } | null;
  transferStatus?: TransferStatus | null;
  transferRespondedAt?: string | null;
}

export interface CreateExpensePayload {
  projectId: string;
  submittedAmount: number;
  expenseDate: string;
  mode: ExpenseMode;
  receiver: string;
  paidFor: PaidForCategory;
  description?: string;
  transferToFieldManagerId?: string;
}

export interface ReviewExpensePayload {
  status: ExpenseStatus;
  approvedAmount?: number;
  reimbursedAmount?: number;
}

export interface RespondTransferPayload {
  accept: boolean;
}

// New — for the "+" reimburse-to-field-manager flow on the AM project screen
export interface ReimburseFieldManagerPayload {
  fieldManagerId: string;
  amount: number;
}

export interface ReimburseResult {
  totalReimbursed: number;
  updatedExpenseIds: string[];
}

// New — for statement filters (used by both JSON preview and PDF export)
export interface StatementFilters {
  startDate?: string;
  endDate?: string;
  categories?: PaidForCategory[];
  status?: ExpenseStatus;
}
