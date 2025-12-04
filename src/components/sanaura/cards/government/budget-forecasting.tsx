
'use client';
import { TrendingUp, Shield, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const forecastData = [
  {
    title: 'Predicted Spend',
    value: '₹52.3Cr',
    description: '+15.8% from current',
    icon: <TrendingUp className="w-6 h-6 text-blue-400" />,
    bgColor: 'bg-blue-900/30',
    borderColor: 'border-blue-500/30',
    textColor: 'text-blue-400'
  },
  {
    title: 'Savings Potential',
    value: '₹6.8Cr',
    description: 'Via fraud prevention',
    icon: <Shield className="w-6 h-6 text-green-400" />,
    bgColor: 'bg-green-900/30',
    borderColor: 'border-green-500/30',
    textColor: 'text-green-400'
  },
  {
    title: 'New Beneficiaries',
    value: '2.4M',
    description: 'Estimated enrollment',
    icon: <Users className="w-6 h-6 text-purple-400" />,
    bgColor: 'bg-purple-900/30',
    borderColor: 'border-purple-500/30',
    textColor: 'text-purple-400'
  },
];

export default function BudgetForecasting() {
  return (
    <div>
       <h3 className="text-xl font-headline font-semibold flex items-center gap-2 mb-4">
          AI Budget Forecasting - Next Quarter
        </h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {forecastData.map((item) => (
          <Card key={item.title} className={cn('border-2', item.bgColor, item.borderColor)}>
            <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
               <div className="p-3 rounded-md bg-black/20">
                {item.icon}
              </div>
            </CardHeader>
            <CardContent>
              <div className={cn('text-3xl font-bold font-headline', item.textColor)}>{item.value}</div>
              <p className="text-md font-semibold text-white mt-1">{item.title}</p>
              <p className={cn('text-sm mt-1', item.textColor)}>{item.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
