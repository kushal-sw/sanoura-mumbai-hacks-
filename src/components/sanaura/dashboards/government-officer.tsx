'use client';
import { useState, useMemo } from 'react';
import dynamic from 'next/dynamic';
import {
  BarChart,
  ClipboardList,
  Shield,
  FileText,
  BookOpen,
  Siren,
  X,
  Gavel,
  AlertTriangle,
  Send,
  Package,
  Cpu,
} from 'lucide-react';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import StatCard from '../cards/government/stat-card';
import FraudDetectionTrends from '../cards/government/fraud-detection-trends';
import BudgetByRegion from '../cards/government/budget-by-region';
import { Button } from '@/components/ui/button';
import ClaimsQueue from '../cards/government/claims-queue';
import AuditTrailLog from '../cards/government/audit-trail-log';
import GenerateReport from '../cards/government/generate-report';
import GovernmentDailyBriefing from '../cards/government/government-daily-briefing';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import CompliancePanel from '../cards/government/compliance-panel';
import PolicyPredictor from '../cards/government/policy-predictor';
import { emergencyEvents, type EmergencyEvent } from '@/lib/data';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import AgentMonitoring from '../cards/government/agent-monitoring';


const GeoHeatmap = dynamic(() => import('../cards/government/geo-heatmap'), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-muted flex items-center justify-center"><p>Loading map...</p></div>
});


const TABS = [
  { id: 'overview', icon: <BarChart className="w-4 h-4" />, label: 'Overview' },
  { id: 'claims', icon: <ClipboardList className="w-4 h-4" />, label: 'Claims' },
  { id: 'agents', icon: <Cpu className="w-4 h-4" />, label: 'Agents' },
  { id: 'policy', icon: <Shield className="w-4 h-4" />, label: 'Policy' },
  { id: 'compliance', icon: <Gavel className="w-4 h-4" />, label: 'Compliance' },
  { id: 'reports', icon: <FileText className="w-4 h-4" />, label: 'Reports' },
  { id: 'audit', icon: <BookOpen className="w-4 h-4" />, label: 'Audit Trail' },
];

export default function GovernmentOfficerDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<EmergencyEvent | null>(emergencyEvents[0]);
  const { toast } = useToast();

  const handleActionClick = (label: string, event: EmergencyEvent) => {
    toast({
      title: 'Action Initiated',
      description: `"${label}" for event at ${event.location} has been logged.`,
    });
  };
  
  const getSeverityBadge = (severity: 'Critical' | 'High' | 'Moderate') => {
    switch (severity) {
      case 'Critical': return 'bg-red-500/20 text-red-300 border-red-500/30';
      case 'High': return 'bg-orange-500/20 text-orange-300 border-orange-500/30';
      case 'Moderate': return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
    }
  };
  
  const activeEvents = useMemo(() => emergencyEvents.filter(e => e.status === 'Active'), []);
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-headline">Government Officer Dashboard</h1>
      </div>

      <GovernmentDailyBriefing setActiveTab={setActiveTab} />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Budget" value="₹45.2Cr" trend="+12.3%" icon="currency" />
        <StatCard title="Utilized" value="₹32.8Cr" trend="+8.1%" icon="utilized" />
        <StatCard title="Pending Review" value="₹8.4Cr" icon="pending" />
        <StatCard title="Fraud Prevented" value="₹4.2Cr" trend="-2.4%" icon="fraud" />
      </div>

      <Tabs defaultValue="overview" className="w-full" value={activeTab} onValueChange={setActiveTab}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2 border-b">
            <TabsList className="grid w-full grid-cols-4 sm:grid-cols-7 bg-transparent p-0 border-b rounded-none h-auto justify-start">
              {TABS.map(tab => (
                <TabsTrigger key={tab.id} value={tab.id} className={cn("pb-3 rounded-none flex-col sm:flex-row h-14 sm:h-auto gap-2 data-[state=active]:bg-primary/10", activeTab === tab.id ? 'data-[state=active]:border-b-2 data-[state=active]:border-primary' : '')}>
                   {tab.icon}
                   <span className="hidden sm:inline-block text-xs">{tab.label}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          <Button variant="destructive" className="gap-2 shrink-0 mt-2 sm:mt-0" onClick={() => setIsMapOpen(true)}>
            <Siren className="w-4 h-4" />
            <span className="hidden lg:inline">Emergency Center</span>
          </Button>
        </div>

        <div className="mt-6">
            <TabsContent value="overview">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <FraudDetectionTrends />
                <BudgetByRegion />
              </div>
            </TabsContent>
            <TabsContent value="claims">
                <div className="grid grid-cols-1 gap-6">
                  <ClaimsQueue />
                </div>
            </TabsContent>
             <TabsContent value="agents">
                <AgentMonitoring />
            </TabsContent>
            <TabsContent value="policy">
                <PolicyPredictor />
            </TabsContent>
            <TabsContent value="compliance">
                <CompliancePanel />
            </TabsContent>
            <TabsContent value="reports">
              <GenerateReport />
            </TabsContent>
            <TabsContent value="audit">
              <AuditTrailLog />
            </TabsContent>
        </div>
      </Tabs>
      
       <Dialog open={isMapOpen} onOpenChange={setIsMapOpen}>
        <DialogContent className="max-w-7xl h-full sm:h-[90vh] flex flex-col p-4">
          <DialogHeader className="shrink-0">
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <Siren className="w-5 h-5 text-destructive" />
              Emergency Command Center
            </DialogTitle>
            <DialogDescription>
             Powered by the <span className="font-semibold text-foreground">Emergency Prediction Agent</span>. Live map of regional emergencies with AI-driven alerts and actions.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
            <div className={cn("lg:col-span-2 rounded-lg overflow-hidden border min-h-[300px] lg:min-h-0", isMapOpen ? "block" : "hidden")}>
              <GeoHeatmap />
            </div>
            <div className="flex flex-col gap-4 min-h-0">
              <div className="flex-1 flex flex-col min-h-0 border rounded-lg p-4 bg-secondary/30">
                  <h3 className="font-semibold mb-2">Live Alerts ({activeEvents.length})</h3>
                  <ScrollArea className="flex-1 pr-2 -mr-2">
                      <div className="space-y-2">
                          {activeEvents.map(event => (
                              <button key={event.id} onClick={() => setSelectedEvent(event)} className={cn("w-full text-left p-3 rounded-md border transition-colors", selectedEvent?.id === event.id ? 'bg-primary/10 border-primary' : 'bg-background/50 hover:bg-background')}>
                                  <div className="flex justify-between items-center">
                                      <p className="font-semibold text-sm">{event.type}</p>
                                      <Badge variant="outline" className={getSeverityBadge(event.severity)}>{event.severity}</Badge>
                                  </div>
                                  <p className="text-xs text-muted-foreground">{event.location}</p>
                              </button>
                          ))}
                      </div>
                  </ScrollArea>
              </div>
              <div className="flex-1 flex flex-col min-h-0 border rounded-lg p-4 bg-secondary/30">
                <h3 className="font-semibold mb-2">Event Details</h3>
                {selectedEvent ? (
                    <ScrollArea className="flex-1 pr-2 -mr-2">
                        <div className="space-y-3 text-sm">
                            <div>
                                <p className="font-bold">{selectedEvent.type} at {selectedEvent.location}</p>
                                <p className="text-xs text-muted-foreground">{selectedEvent.timestamp}</p>
                            </div>
                            <p className="p-2 rounded-md bg-background/50 text-muted-foreground">{selectedEvent.summary}</p>
                             <div>
                                <p className="font-semibold text-xs mb-1">AI Escalation Risk</p>
                                <div className="flex items-center gap-2">
                                    <Progress value={selectedEvent.escalationRisk} className="h-1.5" />
                                    <span className="font-bold text-base text-red-400">{selectedEvent.escalationRisk}%</span>
                                </div>
                            </div>
                            <div className="p-3 rounded-md bg-blue-900/30 border border-blue-500/30">
                                <h4 className="font-semibold text-blue-300 text-xs mb-1">AI Recommended Action</h4>
                                <p className="text-blue-300/80">{selectedEvent.aiRecommendation}</p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {selectedEvent.recommendedActions.map(action => (
                                    <Button key={action.label} size="sm" className="h-8 text-xs" onClick={() => handleActionClick(action.label, selectedEvent)}>
                                        <Send className="w-3 h-3 mr-1.5"/>{action.label}
                                    </Button>
                                ))}
                            </div>
                        </div>
                    </ScrollArea>
                ) : (
                    <div className="flex items-center justify-center h-full text-muted-foreground">
                        <p>Select an alert to view details.</p>
                    </div>
                )}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
