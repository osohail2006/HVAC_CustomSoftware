import { notFound } from "next/navigation";
import CustomerForm from "@/components/customers/CustomerForm";
import PageHeader from "@/components/layout/PageHeader";
import { requirePage } from "@/server/auth";
import { getCustomer } from "@/server/data/customers";

export default async function EditCustomerPage({ params }: { params: { id: string } }) {
  await requirePage("records");
  const customer = await getCustomer(params.id);
  if (!customer) notFound();
  return (
    <>
      <PageHeader eyebrow="CUSTOMER RECORDS" title={`Edit ${customer.name}`} subtitle="Update contact details." />
      <div className="cd narrow"><CustomerForm customer={customer} /></div>
    </>
  );
}
