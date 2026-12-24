import "server-only";
import { UserError } from "@/server/errors";
import { nextId, read, transaction } from "@/server/store";
import type { Customer } from "@/types";

export const listCustomers = async () => (await read()).customers;
export const getCustomer = async (id: string) => (await read()).customers.find((c) => c.id === id) ?? null;

export const createCustomer = (input: Omit<Customer, "id">) =>
  transaction((db) => {
    const customer = { id: nextId(db, "C", 3), ...input };
    db.customers.push(customer);
    return customer;
  });
export const updateCustomer = (id: string, input: Omit<Customer, "id">) =>
  transaction((db) => {
    const customer = db.customers.find((c) => c.id === id);
    if (!customer) throw new UserError("This customer no longer exists.");
    return Object.assign(customer, input);
  });
