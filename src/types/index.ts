// Shared types. Dates are "YYYY-MM-DD" and date-times "YYYY-MM-DDTHH:mm", both in business-local time.
export type Role = "admin" | "data_entry";
export type User = { id: string; name: string; username: string; role: Role; passwordHash: string };
/** What the UI may know about the signed-in user. */
export type SessionUser = Omit<User, "passwordHash">;
export type Session = { token: string; userId: string; expiresAt: number };

export const CUSTOMER_TYPES = ["Residential", "Commercial"] as const;
export type CustomerType = (typeof CUSTOMER_TYPES)[number];
export type Customer = {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  type: CustomerType;
  nextServiceDue: string | null;
};

export const SERVICE_TYPES = ["Repair", "Installation", "Maintenance", "Other"] as const;
export type ServiceType = (typeof SERVICE_TYPES)[number];

export type Technician = { id: string; name: string; phone: string; services: ServiceType[]; active: boolean };

export type Equipment = { id: string; name: string; serial: string; quantity: number; buyPrice: number; sellPrice: number };

export const JOB_STATUSES = ["Scheduled", "In progress", "Completed", "Cancelled"] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];
export type JobPart = { equipmentId: string; quantity: number };
/** A service record: what was done, for whom, when and by whom. */
export type Job = {
  id: string;
  customerId: string;
  technicianId: string;
  service: string;
  type: ServiceType;
  date: string;
  status: JobStatus;
  /** Labour / service charge, before equipment. */
  charge: number;
  /** Equipment used. Priced and taken out of stock when the invoice is generated. */
  parts: JobPart[];
  notes: string;
};

/** unitCost is what the business paid, frozen at invoice time so later price changes don't alter past profit. */
export type InvoiceLine = { description: string; equipmentId: string | null; quantity: number; unitPrice: number; unitCost: number };
export const PAYMENT_METHODS = ["Cash", "Card", "Bank transfer", "Cheque"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
export type Payment = { id: string; date: string; amount: number; method: PaymentMethod };
export type Invoice = {
  id: string;
  jobId: string;
  customerId: string;
  issueDate: string;
  dueDate: string;
  lines: InvoiceLine[];
  taxRate: number;
  payments: Payment[];
  cancelled: boolean;
};
export type InvoiceStatus = "Paid" | "Partly paid" | "Unpaid" | "Overdue" | "Cancelled";

export const APPOINTMENT_STATUSES = ["Pending", "Confirmed", "In progress", "Completed", "Cancelled"] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];
export type Appointment = {
  id: string;
  customerId: string;
  technicianId: string;
  service: string;
  type: ServiceType;
  start: string;
  minutes: number;
  status: AppointmentStatus;
  notes: string;
  jobId: string | null;
};

export const EXPENSE_CATEGORIES = ["Wages", "Rent & utilities", "Vehicle & fuel", "Tools & supplies", "Marketing", "Other"] as const;
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];
export type Expense = { id: string; date: string; category: ExpenseCategory; description: string; amount: number };

/** Result of a form submission; `ok` changes on every success so forms can reset. */
export type FormState = { error?: string; ok?: number };
