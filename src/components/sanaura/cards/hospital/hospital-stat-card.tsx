'use client';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type StatCardProps = {
  title: string;
  value: string;
  icon: React.ReactNode;
  iconBgColor?: string;
  textColor?: string;
};

export default function HospitalStatCard({ title, value, icon, iconBgColor = 'bg-blue-500/20', textColor = 'text-foreground' }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      <Card className="bg-card/80 backdrop-blur-sm h-full">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
           <div className={cn('p-3 rounded-md', iconBgColor)}>
            {icon}
          </div>
        </CardHeader>
        <CardContent>
          <div className={cn('text-3xl font-bold font-headline', textColor)}>{value}</div>
          <p className="text-sm font-semibold text-muted-foreground mt-1">{title}</p>
        </CardContent>
      </Card>
    </motion.div>
  );
};
