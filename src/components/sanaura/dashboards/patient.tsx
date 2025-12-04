'use client';
import { useState } from 'react';
import {
  Heart,
  Activity,
  Droplet,
  User,
  TrendingUp,
  Calendar,
  Pill,
  FileText,
  Shield,
  Users,
  Search,
  FilePlus,
} from 'lucide-react';
import PatientStatCard from '../cards/patient/patient-stat-card';
import HealthProgressChart from '../cards/patient/health-progress-chart';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import HealthGoals from '../cards/patient/health-goals';
import AppointmentBooking from '../cards/patient/appointment-booking';
import MedicationManager from '../cards/patient/medication-manager';
import HealthRecords from '../cards/patient/health-records';
import InsuranceAndSchemes from '../cards/patient/insurance-and-schemes';
import FamilyHealth from '../cards/patient/family-health';
import SymptomChecker from '../cards/patient/symptom-checker';
import DailyHealthBriefing from '../cards/patient/daily-health-briefing';

const tabs = [
  { id: 'overview', label: 'Overview', icon: <TrendingUp className="w-4 h-4" /> },
  { id: 'appointment', label: 'Appointments', icon: <Calendar className="w-4 h-4" /> },
  { id: 'symptom', label: 'Symptom Checker', icon: <Search className="w-4 h-4" /> },
  { id: 'medications', label: 'Medications', icon: <Pill className="w-4 h-4" /> },
  { id: 'records', label: 'Records', icon: <FileText className="w-4 h-4" /> },
  { id: 'schemes', label: 'Schemes & Claims', icon: <FilePlus className="w-4 h-4" /> },
  { id: 'family', label: 'Family', icon: <Users className="w-4 h-4" /> },
];

export default function PatientDashboard() {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-headline">Patient Dashboard</h1>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <PatientStatCard
          title="Heart Rate"
          value="72 bpm"
          icon={<Heart className="w-6 h-6 text-red-400" />}
          iconBgColor="bg-red-900/30"
        />
        <PatientStatCard
          title="Blood Pressure"
          value="120/80"
          icon={<Activity className="w-6 h-6 text-blue-400" />}
          iconBgColor="bg-blue-900/30"
        />
        <PatientStatCard
          title="Glucose"
          value="95 mg/dL"
          icon={<Droplet className="w-6 h-6 text-green-400" />}
          iconBgColor="bg-green-900/30"
        />
        <PatientStatCard
          title="Weight"
          value="68 kg"
          icon={<User className="w-6 h-6 text-purple-400" />}
          iconBgColor="bg-purple-900/30"
          badge="-2kg"
        />
      </div>
      
      <Tabs defaultValue="overview" value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4 sm:grid-cols-7 bg-transparent p-0 border-b border-border rounded-none h-auto justify-start">
            {tabs.map(tab => (
                 <TabsTrigger 
                    key={tab.id} 
                    value={tab.id}
                    className={cn(
                        "flex flex-col sm:flex-row items-center justify-center gap-2 pb-3 border-b-2 border-transparent text-muted-foreground data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none rounded-none h-14 sm:h-auto",
                        activeTab === tab.id ? "bg-primary/10" : ""
                    )}
                 >
                     {tab.icon}
                     <span className="hidden md:inline text-xs">{tab.label}</span>
                 </TabsTrigger>
            ))}
        </TabsList>

        <TabsContent value="overview" className="mt-6">
            <DailyHealthBriefing />
            <div className="mt-6">
                <h3 className="text-lg font-headline font-semibold mb-4">Health Goals</h3>
                <HealthGoals />
            </div>
            <div className="mt-8">
              <HealthProgressChart />
            </div>
        </TabsContent>
        <TabsContent value="appointment" className="mt-6">
            <div className="max-w-md mx-auto">
                <AppointmentBooking />
            </div>
        </TabsContent>
        <TabsContent value="medications" className="mt-6">
            <div className="max-w-2xl mx-auto">
                <MedicationManager />
            </div>
        </TabsContent>
        <TabsContent value="records" className="mt-6">
            <div className="max-w-3xl mx-auto">
                <HealthRecords />
            </div>
        </TabsContent>
        <TabsContent value="schemes" className="mt-6">
            <div className="max-w-3xl mx-auto">
                <InsuranceAndSchemes />
            </div>
        </TabsContent>
        <TabsContent value="family" className="mt-6">
            <div className="max-w-4xl mx-auto">
                <FamilyHealth />
            </div>
        </TabsContent>
        <TabsContent value="symptom" className="mt-6">
          <div className="max-w-4xl mx-auto">
            <SymptomChecker onBookAppointment={() => setActiveTab('appointment')} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
