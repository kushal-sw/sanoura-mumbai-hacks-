'use client';
import { motion } from 'framer-motion';
import { DollarSign, Activity, Clock, ShieldAlert } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type StatCardProps = {
  title: string;
  value: string;
  trend?: string;
  icon: 'currency' | 'utilized' | 'pending' | 'fraud';
};

const iconMap = {
  currency: {
    icon: <DollarSign className="w-5 h-5 text-white" />,
    bgColor: 'bg-blue-500',
  },
  utilized: {
    icon: <Activity className="w-5 h-5 text-white" />,
    bgColor: 'bg-green-500',
  },
  pending: {
    icon: <Clock className="w-5 h-5 text-white" />,
    bgColor: 'bg-amber-500',
  },
  fraud: {
    icon: <ShieldAlert className="w-5 h-5 text-white" />,
    bgColor: 'bg-red-500',
  },
};

const StatCard = ({ title, value, trend, icon }: StatCardProps) => {
  const isPositive = trend && trend.startsWith('+');
  const isNegative = trend && trend.startsWith('-');

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      <Card className="bg-card/80 backdrop-blur-sm">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
          <div className={`p-2 rounded-md ${iconMap[icon].bgColor}`}>
            {iconMap[icon].icon}
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{value}</div>
          {trend && (
            <p
              className={cn(
                'text-xs text-muted-foreground',
                isPositive && 'text-green-500',
                isNegative && 'text-red-500'
              )}
            >
              {trend} vs last month
            </p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default StatCard;
