
import type { ReactNode } from "react";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  return (
    <div className="h-dvh w-full overflow-hidden bg-[#f5f8f6] font-sans text-slate-800">

      <div className="flex h-full min-h-0 flex-col overflow-hidden lg:flex-row">

        {/* Sidebar */}
        <DashboardSidebar />

        {/* Main Dashboard Area */}
        <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">

          

          {/* Dashboard Content */}
          <section className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden">
            <div className="mx-auto w-full max-w-[1600px] p-3 sm:p-5 md:p-6 lg:p-8">
              {children}
            </div>
          </section>

        </main>
      </div>
    </div>
  );
}
