import { notFound, redirect } from "next/navigation";
import JobForm from "@/components/jobs/JobForm";
import { jobFormOptions } from "@/components/jobs/jobFormOptions";
import PageHeader from "@/components/layout/PageHeader";
import { requirePage } from "@/server/auth";
import { getJobInvoice } from "@/server/data/invoices";
import { getJob } from "@/server/data/jobs";

export default async function EditJobPage({ params }: { params: { id: string } }) {
  await requirePage("records");
  const job = await getJob(params.id);
  if (!job) notFound();
  if (await getJobInvoice(job.id)) redirect(`/jobs/${job.id}`);
  return (
    <>
      <PageHeader eyebrow="SERVICE JOBS" title={`Edit ${job.id}`} subtitle="Update this service record." />
      <div className="cd narrow"><JobForm {...await jobFormOptions(job.technicianId)} values={job} /></div>
    </>
  );
}
