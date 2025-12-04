'use client';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { DashboardCard } from '@/components/sanaura/dashboard-card';
import { fraudDetectionTrendsData } from '@/lib/data';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';

const chartConfig = {
  fraud: {
    label: "Fraudulent",
    color: "hsl(var(--destructive))",
  },
  legit: {
    label: "Legitimate",
    color: "hsl(var(--chart-2))",
  },
};

export default function FraudDetectionTrends() {
  return (
    <DashboardCard>
      <h3 className="text-lg font-headline font-semibold">Fraud Detection Trends</h3>
      <div className="h-[250px] w-full mt-4">
        <ChartContainer config={chartConfig} className="w-full h-full">
          <AreaChart
            data={fraudDetectionTrendsData}
            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            accessibilityLayer
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              label={{ value: 'Claims (%)', angle: -90, position: 'insideLeft', offset: 10 }}
            />
            <Tooltip content={<ChartTooltipContent indicator="dot" />} />
            <defs>
              <linearGradient id="colorFraud" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-fraud)" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="var(--color-fraud)" stopOpacity={0.1}/>
              </linearGradient>
               <linearGradient id="colorLegit" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-legit)" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="var(--color-legit)" stopOpacity={0.05}/>
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey="legit"
              stackId="1"
              stroke="var(--color-legit)"
              fill="url(#colorLegit)"
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="fraud"
              stackId="1"
              stroke="var(--color-fraud)"
              fill="url(#colorFraud)"
              strokeWidth={2}
            />
          </AreaChart>
        </ChartContainer>
      </div>
    </DashboardCard>
  );
}
