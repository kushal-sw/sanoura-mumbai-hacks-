'use client';
import { Pie, PieChart, ResponsiveContainer, Cell, Tooltip } from 'recharts';
import { DashboardCard } from '@/components/sanaura/dashboard-card';
import { budgetByRegionData } from '@/lib/data';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';

const chartConfig = {
  value: {
    label: "Budget (Cr)",
  },
  ...budgetByRegionData.reduce((acc, cur) => {
    acc[cur.region] = {
      label: cur.region,
      color: cur.fill,
    };
    return acc;
  }, {} as any)
};

export default function BudgetByRegion() {
  return (
    <DashboardCard>
      <h3 className="text-lg font-headline font-semibold">Budget by Region</h3>
      <div className="h-[250px] w-full mt-4">
        <ChartContainer config={chartConfig} className="w-full h-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip
                content={<ChartTooltipContent nameKey="region" hideLabel />}
              />
              <Pie
                data={budgetByRegionData}
                dataKey="value"
                nameKey="region"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={({ cx, cy, midAngle, innerRadius, outerRadius, value, index }) => {
                  const RADIAN = Math.PI / 180;
                  const radius = innerRadius + (outerRadius - innerRadius) * 1.2;
                  const x = cx + radius * Math.cos(-midAngle * RADIAN);
                  const y = cy + radius * Math.sin(-midAngle * RADIAN);
                  return (
                    <text
                      x={x}
                      y={y}
                      fill="hsl(var(--foreground))"
                      textAnchor={x > cx ? 'start' : 'end'}
                      dominantBaseline="central"
                      className="text-xs"
                    >
                      {budgetByRegionData[index].region}: ₹{value}Cr
                    </text>
                  );
                }}
                labelLine={false}
              >
                {budgetByRegionData.map((entry) => (
                  <Cell key={`cell-${entry.region}`} fill={entry.fill} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </ChartContainer>
      </div>
    </DashboardCard>
  );
}
