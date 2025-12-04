
'use client';
import { AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import type { Role } from '@/lib/data';
import Header from './header';
import GovernmentOfficerDashboard from '../dashboards/government-officer';
import HospitalAdminDashboard from '../dashboards/hospital-admin';
import DoctorDashboard from '../dashboards/doctor';
import PatientDashboard from '../dashboards/patient';
import { cn } from '@/lib/utils';
import { SidebarProvider } from '@/components/ui/sidebar';

const dashboardViews: Record<Role, React.ReactNode> = {
  'Government Officer': <GovernmentOfficerDashboard />,
  'Hospital Admin': <HospitalAdminDashboard />,
  'Doctor': <DoctorDashboard />,
  'Patient': <PatientDashboard />,
};

type DashboardLayoutProps = {
  initialRole: Role;
  onLogout: () => void;
};

export default function DashboardLayout({ initialRole, onLogout }: DashboardLayoutProps) {
  const [currentRole, setRole] = useState<Role>(initialRole);

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full flex-col bg-background">
        <Header currentRole={currentRole} setRole={setRole} onLogout={onLogout} />
        <div className="flex flex-1 overflow-hidden">
          <main className={cn("flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8")}>
            <AnimatePresence mode="wait">
              <div key={currentRole}>
                {dashboardViews[currentRole]}
              </div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
