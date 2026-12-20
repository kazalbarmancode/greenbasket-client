
import type { ReactNode } from "react";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import DashboardGuard from "@/components/dashboard/DashboardGuard";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  return (
    <DashboardGuard>
      <div className="h-dvh w-full overflow-hidden bg-[#f5f8f6] font-sans text-slate-800">
        <div className="flex h-full min-h-0 flex-col overflow-hidden lg:flex-row">
          <DashboardSidebar />

          <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
            <section className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden">
              <div className="mx-auto w-full max-w-[1600px] p-3 sm:p-5 md:p-6 lg:p-8">
                {children}
              </div>
            </section>
          </main>
        </div>
      </div>
    </DashboardGuard>
  );
}
