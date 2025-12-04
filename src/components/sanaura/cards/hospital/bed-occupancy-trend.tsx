'use client';
import { Line, LineChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { DashboardCard } from '@/components/sanaura/dashboard-card';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';

const trendData = [
  { time: '00:00', General: 80, ICU: 15, Emergency: 10 },
  { time: '04:00', General: 82, ICU: 16, Emergency: 12 },
  { time: '08:00', General: 90, ICU: 18, Emergency: 14 },
  { time: '12:00', General: 88, ICU: 17, Emergency: 11 },
  { time: '16:00', General: 92, ICU: 19, Emergency: 13 },
  { time: '20:00', General: 95, ICU: 20, Emergency: 15 },
];

const chartConfig = {
  General: {
    label: 'General Ward',
    color: 'hsl(var(--chart-1))',
  },
  ICU: {
    label: 'ICU',
    color: 'hsl(var(--chart-2))',
  },
  Emergency: {
    label: 'Emergency',
    color: 'hsl(var(--destructive))',
  },
};

export default function BedOccupancyTrend() {
  return (
    <DashboardCard>
      <h3 className="text-lg font-headline font-semibold">Bed Occupancy - 24hr Trend</h3>
      <div className="h-[300px] w-full mt-4">
        <ChartContainer config={chartConfig} className="w-full h-full">
          <LineChart
            data={trendData}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            accessibilityLayer
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="time" tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              domain={[0, 160]}
              label={{ value: 'Beds', angle: -90, position: 'insideLeft', offset: 10 }}
            />
            <Tooltip
              content={<ChartTooltipContent indicator="dot" />}
            />
            <Line
              type="monotone"
              dataKey="General"
              stroke="var(--color-General)"
              strokeWidth={2}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="ICU"
              stroke="var(--color-ICU)"
              strokeWidth={2}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="Emergency"
              stroke="var(--color-Emergency)"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ChartContainer>
      </div>
    </DashboardCard>
  );
}
