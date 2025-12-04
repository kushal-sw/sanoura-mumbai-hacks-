'use client';
import { useState } from 'react';
import { Pill, History, Bell, ShoppingCart, Bot, Repeat } from 'lucide-react';
import { DashboardCard } from '@/components/sanaura/dashboard-card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { prescriptionData, type Medication } from '@/lib/data';
import { cn } from '@/lib/utils';


export default function MedicationManager() {
  const { toast } = useToast();
  const [medications, setMedications] = useState(prescriptionData.current);
  const [autoRefillEnabled, setAutoRefillEnabled] = useState(true);

  const handleReminderToggle = (medId: string, enabled: boolean) => {
    setMedications(prev => 
      prev.map(med => med.id === medId ? { ...med, reminderEnabled: enabled } : med)
    );
    toast({
      title: `Reminder ${enabled ? 'Enabled' : 'Disabled'}`,
      description: `Notifications for ${medications.find(m=>m.id===medId)?.name} have been updated.`,
    });
  };

  const handleOrderNow = (medName: string) => {
    toast({
      title: "✅ Order Placed",
      description: `Your order for ${medName} has been placed for home delivery.`,
    });
  }
  
  const handleAutoRefillToggle = (enabled: boolean) => {
    setAutoRefillEnabled(enabled);
     toast({
      title: `🤖 Medication Auto-Refill Agent ${enabled ? 'Enabled' : 'Disabled'}`,
      description: `The agent will ${enabled ? 'now' : 'no longer'} automatically re-order your medications.`,
    });
  }
  
  const getProgressColor = (daysRemaining: number, totalDays: number) => {
      const percentage = (daysRemaining / totalDays) * 100;
      if (percentage < 25) return 'bg-red-500';
      if (percentage < 50) return 'bg-amber-500';
      return 'bg-green-500';
  }

  return (
    <DashboardCard>
      <h3 className="text-lg font-headline font-semibold flex items-center gap-2 mb-4">
        <Pill className="w-5 h-5 text-primary" />
        Your Medications
      </h3>

       <div className="p-4 rounded-lg bg-secondary/50 mb-6 border">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <Bot className="w-6 h-6 text-accent"/>
              <div>
                <h4 className="font-semibold">Medication Auto-Refill Agent</h4>
                <p className="text-xs text-muted-foreground">AI automatically orders your regular medicines before they run out.</p>
              </div>
            </div>
            <Switch
              checked={autoRefillEnabled}
              onCheckedChange={handleAutoRefillToggle}
              aria-label="Toggle Smart Auto-Refill"
            />
          </div>
           {autoRefillEnabled && (
            <div className="mt-4 p-3 bg-background/50 rounded-md">
                <p className="text-sm font-semibold">Atorvastatin is running low.</p>
                <p className="text-xs text-muted-foreground">Auto-refill in 3 days.</p>
                <div className="flex gap-2 mt-2">
                    <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => handleOrderNow('Atorvastatin')}>Order Now</Button>
                    <Button size="sm" variant="ghost" className="h-7 text-xs">Snooze</Button>
                </div>
            </div>
          )}
      </div>

      <Tabs defaultValue="current">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="current">Current</TabsTrigger>
          <TabsTrigger value="past">Past</TabsTrigger>
        </TabsList>
        <TabsContent value="current" className="mt-4 space-y-4">
          {medications.map(med => (
            <div key={med.id} className="p-4 rounded-lg bg-secondary/50">
              <div className="flex justify-between items-start">
                 <div>
                    <p className="font-bold text-base">{med.name}</p>
                    <p className="text-sm text-muted-foreground">{med.dosage}</p>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">Reminders</span>
                    <Switch 
                        id={`reminder-${med.id}`}
                        checked={med.reminderEnabled}
                        onCheckedChange={(checked) => handleReminderToggle(med.id, checked)}
                    />
                </div>
              </div>

              <Separator className="my-3" />
              
              <div>
                <div className="flex justify-between items-center text-xs mb-1">
                    <span className="font-medium text-muted-foreground">Schedule: {med.schedule} ({med.instructions})</span>
                    <span className="font-semibold">{med.daysRemaining} days left</span>
                </div>
                <Progress 
                    value={(med.daysRemaining / med.totalDays) * 100} 
                    className="h-2" 
                    color={getProgressColor(med.daysRemaining, med.totalDays)}
                />
              </div>

               {med.daysRemaining < 7 && (
                 <div className="flex justify-end mt-4">
                    <Button size="sm" onClick={() => handleOrderNow(med.name)}>
                        <ShoppingCart className="mr-2 h-4 w-4"/>
                        Order Now
                    </Button>
                  </div>
               )}
            </div>
          ))}
        </TabsContent>
        <TabsContent value="past" className="mt-4 space-y-3">
           {prescriptionData.past.map(med => (
             <div key={med.id} className="p-3 rounded-lg bg-secondary/50 opacity-60">
                <p className="font-semibold">{med.name} <span className="text-sm text-muted-foreground font-normal">({med.dosage})</span></p>
                <p className="text-xs text-muted-foreground">{med.schedule} - {med.instructions} ({med.totalDays} days)</p>
             </div>
           ))}
        </TabsContent>
      </Tabs>
    </DashboardCard>
  );
}