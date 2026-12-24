import AdminOverview from "@/components/overview/AdminOverview";
import StaffOverview from "@/components/overview/StaffOverview";
import { can } from "@/lib/permissions";
import { requirePage } from "@/server/auth";

export default async function OverviewPage({ searchParams }: { searchParams: { range?: string; from?: string; to?: string } }) {
  const user = await requirePage("records");
  return can(user.role, "finance") ? <AdminOverview params={searchParams} /> : <StaffOverview />;
}
