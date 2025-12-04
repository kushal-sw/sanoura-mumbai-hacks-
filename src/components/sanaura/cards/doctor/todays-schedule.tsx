
'use client';
import { useState, useMemo } from 'react';
import { Clock, Calendar, User, Stethoscope, Check, Play, Square, ArrowRight, MessageSquare } from 'lucide-react';
import { DashboardCard } from '@/components/sanaura/dashboard-card';
import { todaysSchedule as initialSchedule, type PatientHistory } from '@/lib/data';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

type ScheduleItem = typeof initialSchedule[number] & { status: 'upcoming' | 'in-progress' | 'completed' };

export default function TodaysSchedule() {
  const [schedule, setSchedule] = useState<ScheduleItem[]>(
    initialSchedule.map(item => ({ ...item, status: 'upcoming' }))
  );
  const { toast } = useToast();

  const activeConsultation = useMemo(() => schedule.find(item => item.status === 'in-progress'), [schedule]);
  const nextInQueueIndex = useMemo(() => schedule.findIndex(item => item.status === 'upcoming'), [schedule]);

  const handleAction = (id: string, newStatus: ScheduleItem['status']) => {
    const item = schedule.find(item => item.id === id);
    if (!item) return;

    setSchedule(currentSchedule => currentSchedule.map(item => {
      if (item.id === id) {
        return { ...item, status: newStatus };
      }
      return item;
    }));
    toast({
      title: newStatus === 'in-progress' ? `Consultation Started` : `Consultation Ended`,
      description: `Patient: ${item.patient}`,
    });
  };
  
  const handleFollowUp = (patientName: string) => {
    toast({
        title: "Follow-up Sent",
        description: `A "Get Well Soon" message has been sent to ${patientName}.`,
    })
  }

  return (
    <DashboardCard>
      <h3 className="text-lg font-headline font-semibold flex items-center gap-2 mb-4">
        Today's Schedule
      </h3>
      <ScrollArea className="h-[350px]">
        <div className="space-y-3 pr-4">
          {schedule.map((item, index) => {
            const isNext = !activeConsultation && index === nextInQueueIndex;

            return (
              <div key={item.id} className={cn("flex items-center gap-4 p-3 rounded-lg bg-secondary/50 transition-colors hover:bg-secondary/80", item.status === 'in-progress' && "ring-2 ring-green-500")}>
                <div className="text-center p-3 rounded-lg bg-primary/10 border border-primary/20">
                  <p className="font-bold text-primary">{item.time}</p>
                  <p className="text-xs text-primary/80">{item.duration}</p>
                </div>
                <div className="flex-1 text-left">
                  <p className="font-semibold">{item.patient}</p>
                  <p className="text-sm text-muted-foreground">{item.reason}</p>
                </div>
                <div className="flex flex-col items-center gap-2">
                  {item.status === 'upcoming' && isNext && (
                    <Button size="sm" className="h-8 bg-green-600 hover:bg-green-700" onClick={() => handleAction(item.id, 'in-progress')}>
                      <Play className="mr-2 h-4 w-4" /> Start
                    </Button>
                  )}
                  {item.status === 'in-progress' && (
                    <Button size="sm" variant="destructive" className="h-8" onClick={() => handleAction(item.id, 'completed')}>
                      <Square className="mr-2 h-4 w-4" /> End
                    </Button>
                  )}
                  {item.status === 'completed' && (
                     <Button size="sm" variant="outline" className="h-8" onClick={() => handleFollowUp(item.patient)}>
                        <MessageSquare className="mr-2 h-4 w-4" /> Follow-up
                    </Button>
                  )}
                  {item.status === 'upcoming' && !isNext && <Badge variant="outline">Queued</Badge>}
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </DashboardCard>
  );
}
