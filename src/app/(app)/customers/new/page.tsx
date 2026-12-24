import CustomerForm from "@/components/customers/CustomerForm";
import PageHeader from "@/components/layout/PageHeader";
import { requirePage } from "@/server/auth";

export default async function NewCustomerPage() {
  await requirePage("records");
  return (
    <>
      <PageHeader eyebrow="CUSTOMER RECORDS" title="Add customer" subtitle="Contact details for a new customer." />
      <div className="cd narrow"><CustomerForm /></div>
    </>
  );
}
