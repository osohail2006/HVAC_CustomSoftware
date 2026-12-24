import Footer from "@/components/layout/Footer";
import Sidebar from "@/components/layout/Sidebar";
import { requirePage } from "@/server/auth";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePage("records");
  return (
    <div className="app">
      <Sidebar user={user} />
      <div className="main">
        {children}
        <Footer />
      </div>
    </div>
  );
}
