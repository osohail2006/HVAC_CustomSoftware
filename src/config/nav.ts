import type { Permission } from "@/lib/permissions";

export const nav: { label: string; href: string; needs: Permission }[] = [
  { label: "Overview", href: "/", needs: "records" },
  { label: "Customers", href: "/customers", needs: "records" },
  { label: "Jobs", href: "/jobs", needs: "records" },
  { label: "Appointments", href: "/appointments", needs: "records" },
  { label: "Technicians", href: "/technicians", needs: "manage" },
  { label: "Inventory", href: "/inventory", needs: "records" },
  { label: "Invoices & billing", href: "/invoices", needs: "finance" },
  { label: "Expenses", href: "/expenses", needs: "finance" },
  { label: "Equipment profit", href: "/profit", needs: "finance" },
];
