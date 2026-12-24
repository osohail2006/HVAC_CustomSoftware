// Business-wide settings. Blank contact fields are simply left off the invoice.
export const business = {
  name: "Furnace & AC Experts",
  tagline: "Heating · Cooling · Generator",
  address: "",
  phone: "",
  email: "",
  /** Default tax % on new invoices; editable on each invoice. */
  defaultTaxRate: 0,
  /** Days until an invoice is due. */
  paymentTermsDays: 14,
  /** Stock at or below this counts as low. */
  lowStockAt: 7,
  /** e.g. "America/Toronto". Undefined = the server's own time zone. Set this before hosting. */
  timeZone: undefined as string | undefined,
};
