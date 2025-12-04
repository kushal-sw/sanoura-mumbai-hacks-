
'use client';
import { motion } from 'framer-motion';
import { DashboardCard } from '@/components/sanaura/dashboard-card';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import type { inventory as InventoryType } from '@/lib/data';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useState } from 'react';
import { Edit } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type InventoryItem = (typeof InventoryType)[0];

type CriticalInventoryStatusProps = {
    inventory: InventoryItem[];
    onUpdate: (updatedInventory: InventoryItem[]) => void;
};

export default function CriticalInventoryStatus({ inventory, onUpdate }: CriticalInventoryStatusProps) {
    const { toast } = useToast();
    const [usageItem, setUsageItem] = useState('');
    const [usageQuantity, setUsageQuantity] = useState(1);

    const handleUpdateStockUsage = () => {
        if (!usageItem || usageQuantity <= 0) {
            toast({ variant: 'destructive', title: 'Invalid Usage', description: 'Please select an item and a valid quantity.' });
            return;
        }
        const updatedInventory = inventory.map(item =>
            item.name === usageItem
                ? { ...item, current: Math.max(0, item.current - usageQuantity) }
                : item
        );
        onUpdate(updatedInventory);
        toast({ title: 'Stock Updated', description: `${usageQuantity} units of ${usageItem} marked as used.` });
      };

    const getProgress = (current: number, total: number) => {
        if (total === 0) return 0;
        return (current / total) * 100;
    }

  return (
    <DashboardCard>
      <h3 className="text-lg font-headline font-semibold mb-4">Critical Inventory Status</h3>
      <ScrollArea className="h-[280px]">
        <div className="space-y-6 pr-4">
          {inventory.map((item, index) => {
            const progress = getProgress(item.current, item.total);
            return (
                <motion.div
                key={item.name}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                >
                <div className="flex justify-between items-center text-sm mb-1">
                    <span className="font-medium">{item.name}</span>
                    <span className={cn('font-semibold',
                    progress < 20 ? 'text-red-400' : progress < 50 ? 'text-amber-400' : 'text-muted-foreground'
                    )}>
                    {item.current.toLocaleString()} / {item.total.toLocaleString()}
                    </span>
                </div>
                <Progress value={progress} className="h-2" />
                </motion.div>
            )
          })}
        </div>
      </ScrollArea>
       <Separator className="my-4"/>
        <h4 className="font-semibold mb-2 text-sm">Update Stock Usage</h4>
        <div className="grid grid-cols-5 gap-2">
            <Select onValueChange={setUsageItem}>
                <SelectTrigger className="col-span-3"><SelectValue placeholder="Select item..." /></SelectTrigger>
                <SelectContent>{inventory.map(item => (<SelectItem key={item.name} value={item.name}>{item.name}</SelectItem>))}</SelectContent>
            </Select>
            <Input type="number" className="col-span-2" value={usageQuantity} onChange={(e) => setUsageQuantity(parseInt(e.target.value))} min="1"/>
        </div>
        <Button size="sm" className="w-full mt-2" onClick={handleUpdateStockUsage}><Edit className="mr-2 h-4 w-4"/>Update Usage</Button>
    </DashboardCard>
  );
}
