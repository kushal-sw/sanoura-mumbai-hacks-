'use client';
import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import 'leaflet/dist/leaflet.css';
import {
  LayoutDashboard,
  Ambulance,
  CalendarDays,
  BedDouble,
  Building2,
  Package,
  AlertTriangle,
  Truck,
  TrendingUp,
  Loader2,
  ClipboardCheck,
  Siren,
  Send,
  Users,
  CreditCard,
  BookUp,
  Edit,
  X,
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import HospitalStatCard from '../cards/hospital/hospital-stat-card';
import BedOccupancyTrend from '../cards/hospital/bed-occupancy-trend';
import { Button } from '@/components/ui/button';
import BedAllocation from '../cards/hospital/bed-allocation';
import StaffScheduler from '../cards/hospital/staff-scheduler';
import VendorManagement from '../cards/hospital/vendor-management';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { getPredictiveResourceNeeds } from '@/lib/actions';
import StaffAttendance from '../cards/hospital/staff-attendance';
import AdminsDailyBriefing from '../cards/hospital/admins-daily-briefing';
import InventoryManagement from '../cards/hospital/inventory-management';
import { DashboardCard } from '../dashboard-card';
import { ambulances as initialAmbulances, hospitalLocation, emergencyLocation, inventory as stockInventory } from '@/lib/data';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import PatientManagement from '../cards/hospital/patient-management';
import BillingManagement from '../cards/hospital/billing-management';
import CriticalInventoryStatus from '../cards/hospital/critical-inventory-status';
import GovernmentReporting from '../cards/hospital/government-reporting';

const AmbulanceMap = dynamic(() => import('../cards/hospital/ambulance-map'), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-muted flex items-center justify-center"><p>Loading map...</p></div>,
});


const tabs = [
  { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
  { id: 'patients', label: 'Patients', icon: <Users className="w-4 h-4" /> },
  { id: 'beds', label: 'Beds', icon: <BedDouble className="w-4 h-4" /> },
  { id: 'scheduling', label: 'Scheduling', icon: <CalendarDays className="w-4 h-4" /> },
  { id: 'attendance', label: 'Attendance', icon: <ClipboardCheck className="w-4 h-4" /> },
  { id: 'inventory', label: 'Inventory', icon: <Package className="w-4 h-4" /> },
  { id: 'billing', label: 'Billing', icon: <CreditCard className="w-4 h-4" /> },
  { id: 'vendors', label: 'Vendors', icon: <Building2 className="w-4 h-4" /> },
  { id: 'reporting', label: 'Govt Reporting', icon: <BookUp className="w-4 h-4" /> },
];

export default function HospitalAdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [isClient, setIsClient] = useState(false);
  const [isAutoOrderLoading, setIsAutoOrderLoading] = useState(false);
  const [isAutoOrderDialogOpen, setIsAutoOrderDialogOpen] = useState(false);
  const [prediction, setPrediction] = useState<Record<string, number> | null>(null);
  const { toast } = useToast();
  const [ambulances, setAmbulances] = useState(initialAmbulances);
  const [inventory, setInventory] = useState(stockInventory);
  const [isMapOpen, setIsMapOpen] = useState(false);
  
  useEffect(() => {
    setIsClient(true);
  }, []);
  
  const handleConfirmOrder = () => {
    toast({ title: "Orders Placed!", description: "Supplies have been ordered successfully."});
    setIsAutoOrderDialogOpen(false);
  }

  const handleDispatchAmbulance = (ambulanceId: string) => {
    setAmbulances(prevAmbulances => 
      prevAmbulances.map(amb => 
        amb.id === ambulanceId 
          ? { ...amb, status: 'en-route', eta: 8 } // Simulate ETA
          : amb
      )
    );
    toast({
      title: 'Ambulance Dispatch Agent: Action Taken',
      description: `${ambulanceId} dispatched to emergency scene. Route optimized.`,
    });
  };

  const getAmbulanceStatusBadge = (status: (typeof ambulances[0])['status']) => {
    switch (status) {
      case 'available':
        return 'bg-green-500/20 text-green-300 border-green-500/30';
      case 'en-route':
        return 'bg-orange-500/20 text-orange-300 border-orange-500/30';
      case 'at-hospital':
        return 'bg-sky-500/20 text-sky-300 border-sky-500/30';
      default:
        return 'bg-secondary';
    }
  };
  

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-headline">Hospital Admin Dashboard</h1>
      </div>
      
      <AdminsDailyBriefing setActiveTab={setActiveTab} />

      <Tabs defaultValue="overview" className="w-full" value={activeTab} onValueChange={setActiveTab}>
       <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2 border-b">
          <TabsList className="grid w-full grid-cols-3 sm:grid-cols-9 bg-transparent p-0 border-b rounded-none h-auto justify-start">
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
        <Button variant="destructive" className="gap-2 shrink-0 mt-2 sm:mt-0" onClick={() => setIsMapOpen(true)}>
          <Ambulance className="w-4 h-4" />
          <span className="hidden lg:inline">Ambulance Fleet</span>
        </Button>
      </div>
        
        <div className="mt-6">
            <TabsContent value="overview">
               <div className="grid grid-cols-1 gap-6">
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    <HospitalStatCard title="Ongoing Treatments" value="78" icon={<TrendingUp className="w-6 h-6 text-indigo-400" />} iconBgColor="bg-indigo-500/10" />
                    <HospitalStatCard title="Pending Bills" value="32" icon={<CreditCard className="w-6 h-6 text-green-400" />} iconBgColor="bg-green-500/10" />
                    <HospitalStatCard title="Compliance Violations" value="2" icon={<AlertTriangle className="w-6 h-6 text-red-400" />} iconBgColor="bg-red-500/10" textColor="text-red-400" />
                    <HospitalStatCard title="Ward Cleanliness" value="98%" icon={<ClipboardCheck className="w-6 h-6 text-sky-400" />} iconBgColor="bg-sky-500/10" />
                  </div>
                  <BedAllocation />
                  <BedOccupancyTrend />
                </div>
            </TabsContent>

            <TabsContent value="patients">
              <PatientManagement />
            </TabsContent>
            
            <TabsContent value="beds">
              <div className="space-y-6">
                <BedAllocation />
                <BedOccupancyTrend />
              </div>
            </TabsContent>

            <TabsContent value="scheduling">
              <StaffScheduler />
            </TabsContent>

            <TabsContent value="attendance">
                <StaffAttendance />
            </TabsContent>
            
            <TabsContent value="inventory">
               <div className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <CriticalInventoryStatus inventory={inventory} onUpdate={setInventory} />
                    <InventoryManagement />
                  </div>
                </div>
            </TabsContent>

            <TabsContent value="billing">
              <BillingManagement />
            </TabsContent>

            <TabsContent value="vendors">
              <VendorManagement />
            </TabsContent>

            <TabsContent value="reporting">
               <GovernmentReporting />
            </TabsContent>
        </div>
      </Tabs>
      
      {isMapOpen && (
        <Dialog open={isMapOpen} onOpenChange={setIsMapOpen}>
            <DialogContent className="max-w-7xl h-full sm:h-[90vh] flex flex-col p-4">
            <div className="flex justify-between items-center mb-4 shrink-0">
              <div className='flex flex-col'>
                <h2 className="text-xl font-bold">Ambulance Fleet Tracker</h2>
                <div className="flex items-center gap-2 text-sm text-red-500 font-bold animate-pulse">
                    <Siren className="w-4 h-4"/>
                    <span>EMERGENCY ACTIVE</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
                <div className="lg:col-span-2 h-full w-full rounded-lg overflow-hidden border min-h-[300px] lg:min-h-0">
                    {isClient && (
                    <AmbulanceMap
                        ambulances={ambulances}
                        hospitalLocation={hospitalLocation}
                        emergencyLocation={emergencyLocation}
                    />
                    )}
                </div>
                    <div className="lg:col-span-1 flex flex-col min-h-0">
                    <h4 className="font-semibold mb-2">Fleet Status (Managed by Ambulance Dispatch Agent)</h4>
                    <ScrollArea className="flex-1 pr-2">
                        <div className="space-y-3">
                            {ambulances.map(amb => (
                                <div key={amb.id} className="p-3 bg-secondary/50 rounded-lg border">
                                    <div className="flex justify-between items-start">
                                        <p className="font-bold">{amb.id}</p>
                                        <Badge variant="outline" className={cn('text-xs capitalize', getAmbulanceStatusBadge(amb.status))}>
                                            {amb.status.replace('-', ' ')}
                                        </Badge>
                                    </div>
                                    <div className="text-xs text-muted-foreground mt-2 space-y-1">
                                        <p>Fuel: {amb.fuel}%</p>
                                        {amb.eta && <p>ETA to Scene: {amb.eta} min</p>}
                                    </div>
                                    {amb.status === 'available' && (
                                        <Button 
                                            size="sm" 
                                            className="w-full mt-3 h-8 text-xs bg-orange-600 hover:bg-orange-700"
                                            onClick={() => handleDispatchAmbulance(amb.id)}
                                        >
                                            <Send className="w-3 h-3 mr-2"/>
                                            Agent: Dispatch to Emergency
                                        </Button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </ScrollArea>
                </div>
              </div>
            </DialogContent>
        </Dialog>
      )}

      <AlertDialog open={isAutoOrderDialogOpen} onOpenChange={setIsAutoOrderDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>AI-Powered Order Recommendation</AlertDialogTitle>
              <AlertDialogDescription asChild>
                 <div>
                    {isAutoOrderLoading && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Analyzing stock levels, patient load, and usage patterns...
                        </div>
                    )}
                    {prediction && (
                    <div>
                        <p className="mb-4">Based on the analysis, the following order is recommended:</p>
                        <ul className="list-disc pl-5 space-y-1 bg-secondary/50 p-4 rounded-md">
                        {Object.entries(prediction).map(([item, quantity]) => (
                            <li key={item}><strong>{item}:</strong> {quantity.toLocaleString()} units</li>
                        ))}
                        </ul>
                    </div>
                    )}
                 </div>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction disabled={isAutoOrderLoading || !prediction} onClick={handleConfirmOrder}>
                Confirm Order
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
    </div>
  );
}
