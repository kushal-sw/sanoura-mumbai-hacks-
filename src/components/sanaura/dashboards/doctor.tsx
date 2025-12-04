'use client';
import { useState } from 'react';
import {
  Users,
  Calendar,
  AlertTriangle,
  Clock,
  BarChart,
  Activity,
  FilePenLine,
  Camera,
  BrainCircuit,
  ClipboardCheck,
} from 'lucide-react';
import HospitalStatCard from '../cards/hospital/hospital-stat-card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import TodaysSchedule from '../cards/doctor/todays-schedule';
import PatientTimeline from '../cards/doctor/patient-timeline';
import AiDiagnosis from '../cards/doctor/ai-diagnosis';
import SmartPrescription from '../cards/doctor/smart-prescription';
import AiClinicalScribe from '../cards/doctor/ai-clinical-scribe';
import DoctorsDailyBriefing from '../cards/doctor/doctors-daily-briefing';
import MedicalImageAnalyzer from '../cards/doctor/medical-image-analyzer';
import { cn } from '@/lib/utils';

const tabs = [
  { id: 'overview', label: 'Overview', icon: <BarChart className="w-4 h-4" /> },
  { id: 'timeline', label: 'Timeline', icon: <Activity className="w-4 h-4" /> },
  { id: 'diagnosis', label: 'AI Diagnosis', icon: <BrainCircuit className="w-4 h-4" /> },
  { id: 'prescription', label: 'Smart Prescription', icon: <FilePenLine className="w-4 h-4" /> },
  { id: 'scribe', label: 'Scribe', icon: <ClipboardCheck className="w-4 h-4" /> },
  { id: 'imaging', label: 'Imaging', icon: <Camera className="w-4 h-4" /> },
];

export default function DoctorDashboard() {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="space-y-6">
      <div className="lg:col-span-3 space-y-6">
        <div>
          <h1 className="text-2xl font-bold font-headline">Doctor Dashboard</h1>
        </div>

         <div className="grid grid-cols-1 gap-6">
            <DoctorsDailyBriefing />
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <HospitalStatCard title="Active Patients" value="127" icon={<Users className="w-6 h-6 text-blue-400" />} iconBgColor="bg-blue-500/10" />
          <HospitalStatCard title="Today's Appointments" value="12" icon={<Calendar className="w-6 h-6 text-green-400" />} iconBgColor="bg-green-500/10" />
          <HospitalStatCard title="Critical Cases" value="3" icon={<AlertTriangle className="w-6 h-6 text-red-400" />} iconBgColor="bg-red-500/10" textColor="text-red-400" />
          <div className="relative">
            <HospitalStatCard title="Avg. Wait Time" value="18m" icon={<Clock className="w-6 h-6 text-purple-400" />} iconBgColor="bg-purple-500/10" />
            <div className="absolute top-4 right-4 text-xs font-bold text-red-400 bg-red-900/30 px-2 py-1 rounded-full">-12%</div>
          </div>
        </div>

        <Tabs defaultValue="overview" className="w-full" value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3 sm:grid-cols-6 bg-transparent p-0 border-b border-border rounded-none h-auto justify-start">
            {tabs.map((tab) => (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                className={cn(
                    "flex flex-col sm:flex-row items-center justify-center gap-2 pb-3 border-b-2 border-transparent text-muted-foreground data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none rounded-none h-14 sm:h-auto",
                    activeTab === tab.id ? "bg-primary/10" : ""
                )}
              >
                {tab.icon}
                <span className="hidden sm:inline text-xs">{tab.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value="overview" className="mt-6">
             <div className="grid grid-cols-1 gap-6">
              <TodaysSchedule />
            </div>
          </TabsContent>
          <TabsContent value="timeline" className="mt-6">
            <PatientTimeline />
          </TabsContent>
          <TabsContent value="diagnosis" className="mt-6">
            <AiDiagnosis />
          </TabsContent>
          <TabsContent value="prescription" className="mt-6">
              <SmartPrescription />
          </TabsContent>
           <TabsContent value="scribe" className="mt-6">
            <AiClinicalScribe />
          </TabsContent>
          <TabsContent value="imaging" className="mt-6">
            <MedicalImageAnalyzer />
          </TabsContent>
        </Tabs>
      </div>
      
    </div>
  );
}
