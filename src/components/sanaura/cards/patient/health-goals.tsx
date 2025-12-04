'use client';
import { Target, Footprints, Droplet } from 'lucide-react';
import { DashboardCard } from '@/components/sanaura/dashboard-card';
import { Progress } from '@/components/ui/progress';

const goals = [
  { name: 'Target Weight', icon: <Target className="w-5 h-5 text-purple-400" />, current: 68, target: 65, unit: 'kg', progress: 60, color: 'bg-purple-500' },
  { name: 'Daily Steps', icon: <Footprints className="w-5 h-5 text-sky-400" />, current: 7500, target: 10000, unit: 'steps', progress: 75, color: 'bg-sky-500' },
  { name: 'Blood Sugar', icon: <Droplet className="w-5 h-5 text-green-400" />, current: 95, target: 90, unit: 'mg/dL', progress: 90, color: 'bg-green-500' },
];

export default function HealthGoals() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {goals.map((goal) => (
          <DashboardCard key={goal.name} className="p-4">
            <div className="flex items-center gap-3 mb-2">
                {goal.icon}
                <h4 className="font-semibold">{goal.name}</h4>
            </div>
            <p className="text-3xl font-bold font-headline text-primary">{goal.current.toLocaleString()} <span className="text-base font-normal text-muted-foreground">{goal.unit}</span></p>
            <p className="text-xs text-muted-foreground">Target: {goal.target.toLocaleString()} {goal.unit}</p>
             <Progress value={goal.progress} className="h-2 mt-4" color={goal.color} />
          </DashboardCard>
        ))}
    </div>
  );
}
