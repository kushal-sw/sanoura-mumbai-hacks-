'use client';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { DashboardCard } from '@/components/sanaura/dashboard-card';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';

const chartData = [
  { week: 'Week 1', heartRate: 75, glucose: 100, bloodPressure: 125 },
  { week: 'Week 2', heartRate: 74, glucose: 98, bloodPressure: 122 },
  { week: 'Week 3', heartRate: 72, glucose: 95, bloodPressure: 120 },
  { week: 'Week 4', heartRate: 72, glucose: 95, bloodPressure: 120 },
];

const chartConfig = {
  heartRate: { label: 'Heart Rate', color: 'hsl(var(--chart-3))' },
  glucose: { label: 'Glucose', color: 'hsl(var(--chart-2))' },
  bloodPressure: { label: 'Blood Pressure', color: 'hsl(var(--chart-1))' },
};

export default function HealthProgressChart() {
  return (
    <DashboardCard>
      <h3 className="text-lg font-headline font-semibold mb-4">Health Progress - Last 4 Weeks</h3>
      <div className="h-[250px] w-full">
        <ChartContainer config={chartConfig} className="w-full h-full">
          <AreaChart
            data={chartData}
            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            accessibilityLayer
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.3} />
            <XAxis dataKey="week" tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              domain={[35, 140]}
              ticks={[35, 70, 105, 140]}
            />
            <Tooltip content={<ChartTooltipContent indicator="dot" />} />
             <defs>
              <linearGradient id="colorHeartRate" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-heartRate)" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="var(--color-heartRate)" stopOpacity={0.05}/>
              </linearGradient>
               <linearGradient id="colorGlucose" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-glucose)" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="var(--color-glucose)" stopOpacity={0.05}/>
              </linearGradient>
               <linearGradient id="colorBloodPressure" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-bloodPressure)" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="var(--color-bloodPressure)" stopOpacity={0.05}/>
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey="bloodPressure"
              stroke="var(--color-bloodPressure)"
              fill="url(#colorBloodPressure)"
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="glucose"
              stroke="var(--color-glucose)"
              fill="url(#colorGlucose)"
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="heartRate"
              stroke="var(--color-heartRate)"
              fill="url(#colorHeartRate)"
              strokeWidth={2}
            />
          </AreaChart>
        </ChartContainer>
      </div>
    </DashboardCard>
  );
}
