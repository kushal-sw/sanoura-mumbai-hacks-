'use client';
import { BedDouble, TrendingUp, Users, CheckCircle, XCircle } from 'lucide-react';
import { motion } from 'framer-motion';

import { DashboardCard } from '@/components/sanaura/dashboard-card';
import { bedOccupancy, wardCleanliness } from '@/lib/data';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import { cn } from '@/lib/utils';

export default function BedAllocation() {
  const { toast } = useToast();
  const [cleanliness, setCleanliness] = useState(wardCleanliness);

  const handleCleanlinessUpdate = (wardType: string, status: 'Clean' | 'Requires Cleaning') => {
    setCleanliness(prev => ({
      ...prev,
      [wardType]: status,
    }));
    toast({
      title: 'Ward Status Updated',
      description: `${wardType} ward marked as ${status}.`,
    });
  };

  return (
    <DashboardCard>
      <h3 className="text-lg font-headline font-semibold flex items-center gap-2 mb-4">
        <BedDouble className="w-5 h-5 text-primary" />
        Bed Allocation & Ward Status
      </h3>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {bedOccupancy.map((ward, index) => (
          <motion.div
            key={ward.type}
            className="p-4 rounded-lg bg-secondary/50 flex flex-col justify-between"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
          >
            <div>
              <p className="font-semibold text-lg">{ward.type}</p>
              <p className="text-3xl font-bold font-headline text-primary">
                {ward.occupied} / <span className="text-lg font-body font-normal text-muted-foreground">{ward.total}</span>
              </p>
            </div>
            <div className="mt-3">
              <Progress value={(ward.occupied / ward.total) * 100} className="h-2" />
              <div className="flex justify-between items-center mt-2 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <TrendingUp className="w-3 h-3 text-green-500" />
                  <span>{ward.forecast}%</span>
                </div>
                <span>6hr forecast</span>
              </div>
            </div>
             <div className="mt-4 pt-3 border-t border-border/50">
              <p className="text-xs font-semibold mb-2">Ward Status: 
                <span className={cn('ml-1', cleanliness[ward.type] === 'Clean' ? 'text-green-400' : 'text-amber-400')}>
                    {cleanliness[ward.type]}
                </span>
              </p>
              <div className="flex gap-2">
                <Button size="sm" className="h-7 text-xs w-full bg-green-600/20 text-green-300 hover:bg-green-600/30" onClick={() => handleCleanlinessUpdate(ward.type, 'Clean')}>
                    <CheckCircle className="w-3 h-3 mr-1"/> Clean
                </Button>
                <Button size="sm" className="h-7 text-xs w-full bg-amber-600/20 text-amber-300 hover:bg-amber-600/30" onClick={() => handleCleanlinessUpdate(ward.type, 'Requires Cleaning')}>
                    <XCircle className="w-3 h-3 mr-1"/> Unclean
                </Button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </DashboardCard>
  );
}
