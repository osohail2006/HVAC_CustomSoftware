// Dummy data for the first run. Dates are relative to today so the dashboard always looks alive.
// Edit this file, delete .data/db.json and restart to start fresh.
import { hashPassword } from "@/server/password";
import type { Db } from "@/server/store";
import { round2, sum } from "@/lib/billing";
import { addDays, addMonths, daysBetween, monthEnd, monthStart, today as getToday } from "@/lib/dates";
import type { Appointment, Customer, Equipment, Expense, ExpenseCategory, Invoice, Job, ServiceType, Technician } from "@/types";

/** Shown on the login page in development only. */
export const demoLogins = [
  { name: "Admin Operations", username: "admin", password: "admin123", role: "admin" as const },
  { name: "Data Entry", username: "entry", password: "entry123", role: "data_entry" as const },
];

export function seed(): Db {
  const today = getToday();

  const people: [string, string, string, string, Customer["type"]][] = [
    ["Hannah Brooks", "555-0142", "hannah.b@example.com", "12 Maple St", "Residential"],
    ["Greenview Café", "555-0178", "manager@greenview.example.com", "48 Harbor Rd", "Commercial"],
    ["Daniel Reyes", "555-0119", "d.reyes@example.com", "7 Oak Ave", "Residential"],
    ["Lena Fischer", "555-0133", "lena.f@example.com", "91 Pine Ct", "Residential"],
    ["Park Dental", "555-0165", "office@parkdental.example.com", "3 Elm Plaza", "Commercial"],
    ["Marcus Webb", "555-0107", "m.webb@example.com", "22 Cedar Ln", "Residential"],
    ["Aisha Rahman", "555-0151", "aisha.r@example.com", "60 Birch Way", "Residential"],
  ];
  const customers: Customer[] = people.map(([name, phone, email, address, type], i) => ({
    id: `C-00${i + 1}`, name, phone, email, address, type, nextServiceDue: addMonths(today, 2 + (i % 5)),
  }));

  const technicians: Technician[] = [
    { id: "T-1", name: "Omar Khan", phone: "555-0201", services: ["Repair", "Maintenance"], active: true },
    { id: "T-2", name: "Sara Ali", phone: "555-0202", services: ["Installation", "Repair", "Other"], active: true },
    { id: "T-3", name: "Bilal Ahmed", phone: "555-0203", services: ["Maintenance", "Installation"], active: true },
  ];

  const equipment: Equipment[] = [
    { id: "E-01", name: "Wall-mounted heat pump", serial: "WH-330118", quantity: 18, buyPrice: 640, sellPrice: 790 },
    { id: "E-02", name: "Electric unit heater", serial: "EU-120456", quantity: 4, buyPrice: 210, sellPrice: 285 },
    { id: "E-03", name: "Mini-split air conditioner", serial: "CT12K-884201", quantity: 12, buyPrice: 720, sellPrice: 890 },
    { id: "E-04", name: "Inline duct fan", serial: "DF-770912", quantity: 26, buyPrice: 85, sellPrice: 130 },
    { id: "E-05", name: "Digital thermostat", serial: "DT-405531", quantity: 7, buyPrice: 58, sellPrice: 95 },
    { id: "E-06", name: "Fan motor", serial: "FM-229047", quantity: 0, buyPrice: 74, sellPrice: 110 },
  ];

  // [service, type, labour charge, equipment used, technician]
  const catalogue: [string, ServiceType, number, string | null, string][] = [
    ["AC repair", "Repair", 280, null, "T-1"],
    ["Heat pump install", "Installation", 850, "E-01", "T-2"],
    ["Annual maintenance", "Maintenance", 165, null, "T-1"],
    ["Fan motor repair", "Repair", 220, "E-06", "T-2"],
    ["Mini-split install", "Installation", 780, "E-03", "T-3"],
    ["Thermostat install", "Installation", 140, "E-05", "T-3"],
    ["Furnace repair", "Repair", 360, null, "T-1"],
    ["Generator inspection", "Other", 190, null, "T-2"],
    ["Unit heater install", "Installation", 320, "E-02", "T-3"],
    ["AC tune-up", "Maintenance", 130, null, "T-1"],
    ["Duct fan replacement", "Repair", 210, "E-04", "T-2"],
  ];

  const jobs: Job[] = [];
  const invoices: Invoice[] = [];
  const expenses: Expense[] = [];
  let n = 0;
  for (let back = 5; back >= 0; back--) {
    const start = monthStart(addMonths(today, -back));
    const end = back === 0 ? addDays(today, -1) : monthEnd(start);
    const count = 11 + (5 - back);
    for (let i = 0; i < count; i++) {
      const date = addDays(start, Math.floor((i * 30) / count));
      if (date > end) break;
      const [service, type, charge, part, technicianId] = catalogue[n % catalogue.length];
      const customerId = customers[(n * 3) % customers.length].id;
      n++;
      const job: Job = {
        id: `J-${2000 + n}`, customerId, technicianId, service, type, date, charge, status: "Completed", notes: "",
        parts: part ? [{ equipmentId: part, quantity: 1 }] : [],
      };
      jobs.push(job);

      const age = daysBetween(date, today);
      if (age <= 3) continue; // the newest jobs are still waiting for an invoice
      const item = equipment.find((e) => e.id === part);
      const lines = [{ description: `${service} – labour`, equipmentId: null as string | null, quantity: 1, unitPrice: charge, unitCost: 0 }];
      if (item) lines.push({ description: item.name, equipmentId: item.id, quantity: 1, unitPrice: item.sellPrice, unitCost: item.buyPrice });
      const total = sum(lines, (l) => l.quantity * l.unitPrice);
      const share = age > 40 ? 1 : n % 4 === 0 ? 0 : n % 4 === 1 ? 0.5 : 1;
      invoices.push({
        id: `INV-${1000 + invoices.length + 1}`, jobId: job.id, customerId, issueDate: date, dueDate: addDays(date, 14), lines, taxRate: 0, cancelled: false,
        payments: share ? [{ id: `P-${invoices.length + 1}`, date: addDays(date, Math.min(age, 5)), amount: round2(total * share), method: n % 2 ? "Card" : "Bank transfer" }] : [],
      });
    }
    const costs: [number, ExpenseCategory, string, number][] = [
      [0, "Rent & utilities", "Workshop rent", 700],
      [4, "Vehicle & fuel", "Van fuel", 310 + back * 12],
      [9, "Tools & supplies", "Consumables and refrigerant", 240 + ((back * 37) % 90)],
      [14, "Wages", "Technician wages", 1500],
    ];
    for (const [day, category, description, amount] of costs) {
      const date = addDays(start, day);
      if (date <= today) expenses.push({ id: `X-${expenses.length + 1}`, date, category, description, amount });
    }
  }

  // [day offset, time, minutes, customer, technician, service, type, status]
  const bookings: [number, string, number, number, string, string, ServiceType, Appointment["status"]][] = [
    [-2, "15:00", 60, 6, "T-2", "AC repair", "Repair", "Cancelled"],
    [0, "10:00", 90, 0, "T-1", "AC repair", "Repair", "Confirmed"],
    [0, "14:00", 180, 1, "T-2", "Heat pump install", "Installation", "Confirmed"],
    [1, "09:00", 60, 2, "T-1", "Annual maintenance", "Maintenance", "Confirmed"],
    [1, "13:30", 60, 3, "T-3", "Thermostat install", "Installation", "Pending"],
    [2, "11:00", 120, 4, "T-2", "Duct fan replacement", "Repair", "Pending"],
    [5, "10:30", 60, 5, "T-3", "Unit heater maintenance", "Maintenance", "Pending"],
  ];
  const appointments: Appointment[] = bookings.map(([day, time, minutes, c, technicianId, service, type, status], i) => ({
    id: `A-${301 + i}`, customerId: customers[c].id, technicianId, service, type, start: `${addDays(today, day)}T${time}`, minutes, status, notes: "", jobId: null,
  }));

  return {
    users: demoLogins.map(({ password, ...u }, i) => ({ id: `U-${i + 1}`, ...u, passwordHash: hashPassword(password) })),
    sessions: [], customers, technicians, equipment, jobs, invoices, appointments, expenses,
    counters: {
      C: customers.length, T: technicians.length, E: equipment.length, J: 2000 + n, INV: 1000 + invoices.length,
      P: invoices.length, A: 300 + appointments.length, X: expenses.length,
    },
  };
}
