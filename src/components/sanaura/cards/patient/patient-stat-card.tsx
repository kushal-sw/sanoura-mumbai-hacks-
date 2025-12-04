'use client';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

type PatientStatCardProps = {
  title: string;
  value: string;
  icon: React.ReactNode;
  iconBgColor?: string;
  badge?: string;
};

export default function PatientStatCard({ title, value, icon, iconBgColor = 'bg-blue-500/20', badge }: PatientStatCardProps) {
  return (
    <Card className="bg-card/80 backdrop-blur-sm h-full relative">
      <CardContent className="p-4 flex items-center gap-4">
        <div className={cn('p-3 rounded-md', iconBgColor)}>
          {icon}
        </div>
        <div>
          <div className="text-xl font-bold font-headline">{value}</div>
          <p className="text-sm text-muted-foreground">{title}</p>
        </div>
        {badge && (
          <Badge variant="destructive" className="absolute top-2 right-2 bg-red-500/80 text-white">
            {badge}
          </Badge>
        )}
      </CardContent>
    </Card>
  );
};
