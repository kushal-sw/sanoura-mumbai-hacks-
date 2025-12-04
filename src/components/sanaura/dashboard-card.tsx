'use client';

import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { HTMLMotionProps } from 'framer-motion';

type DashboardCardProps = HTMLMotionProps<'div'> & {
  children: React.ReactNode;
  className?: string;
};

export function DashboardCard({ children, className, ...props }: DashboardCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={cn(className)}
      {...props}
    >
      <Card className="h-full bg-card/80 backdrop-blur-sm">
        <CardContent className="p-4 md:p-6 h-full">{children}</CardContent>
      </Card>
    </motion.div>
  );
}
