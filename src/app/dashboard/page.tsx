'use client';
import { useState } from 'react';
import type { Role } from '@/lib/data';
import DashboardLayout from '@/components/sanaura/layout/dashboard-layout';
import LoginPage from '@/components/sanaura/login-page';

export default function DashboardPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role>('Government Officer');

  if (isAuthenticated) {
    return <DashboardLayout initialRole={selectedRole} onLogout={() => setIsAuthenticated(false)} />;
  }

  return <LoginPage onLogin={setIsAuthenticated} selectedRole={selectedRole} setRole={setSelectedRole} />;
}
