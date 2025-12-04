
'use client';
import { useState, useMemo, useEffect } from 'react';
import { Building2, Search, Star, Mail, Phone, User, ShoppingCart, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { DashboardCard } from '@/components/sanaura/dashboard-card';
import { vendorData, type Vendor } from '@/lib/data';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { generatePurchaseOrderHTML } from '@/lib/reports';

export default function VendorManagement() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [localVendorData, setLocalVendorData] = useState<Vendor[]>(vendorData);

  useEffect(() => {
    // This effect ensures that if the global vendorData is mutated (for simulation),
    // this component's view updates.
    const interval = setInterval(() => {
        // A simple way to trigger a re-render is to create a new array.
        setLocalVendorData([...vendorData]);
    }, 1000); // Check for updates every second

    return () => clearInterval(interval);
  }, []);

  const { toast } = useToast();

  const filteredData = useMemo(() => {
    return localVendorData.filter((vendor) =>
      vendor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vendor.category.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, localVendorData]);

  const getStatusBadge = (status: Vendor['status']) => {
    switch (status) {
      case 'Active':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'On-hold':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'Inactive':
        return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
    }
  };
  
   const getOrderStatusBadge = (status: Vendor['orderHistory'][0]['status']) => {
    switch (status) {
      case 'Delivered':
        return 'bg-green-500/20 text-green-300 border-green-500/30';
      case 'Pending':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      case 'Delayed':
        return 'bg-red-500/20 text-red-300 border-red-500/30';
    }
  };
  
  const handleDownloadPO = (vendor: Vendor, order: Vendor['orderHistory'][0]) => {
    const poHtml = generatePurchaseOrderHTML(vendor, order);
    const printWindow = window.open('', '', 'height=800,width=800');
    if (printWindow) {
      printWindow.document.write(poHtml);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 250);
       toast({
        title: 'Purchase Order Ready',
        description: `Your PO for order ${order.orderId} is being generated.`,
      });
    }
  };

  useEffect(() => {
    if (selectedVendor) {
        const updatedVendor = localVendorData.find(v => v.id === selectedVendor.id);
        if (updatedVendor) {
            setSelectedVendor(updatedVendor);
        }
    }
  }, [localVendorData, selectedVendor]);


  return (
    <DashboardCard>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-headline font-semibold flex items-center gap-2">
          <Building2 className="w-5 h-5 text-primary" />
          Vendor Management
        </h3>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 h-[450px]">
        {/* Vendor List */}
        <div className="flex flex-col">
            <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search vendors..."
              className="pl-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            </div>
            <ScrollArea className="h-full border rounded-md">
                <Table>
                    <TableHeader>
                    <TableRow>
                        <TableHead>Vendor</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Details</TableHead>
                    </TableRow>
                    </TableHeader>
                    <TableBody>
                        <AnimatePresence>
                        {filteredData.map((vendor, index) => (
                        <motion.tr
                            key={vendor.id}
                            layout
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0, x: -20 }}
                            className={cn("hover:bg-muted/50 text-sm cursor-pointer", selectedVendor?.id === vendor.id ? 'bg-primary/10' : '')}
                            onClick={() => setSelectedVendor(vendor)}
                        >
                            <TableCell className="font-medium">{vendor.name}</TableCell>
                            <TableCell className="text-muted-foreground">{vendor.category}</TableCell>
                            <TableCell>
                                <Badge variant="outline" className={cn('font-semibold text-xs', getStatusBadge(vendor.status))}>
                                {vendor.status}
                                </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                                <Star className="w-4 h-4 inline-block mr-1 text-amber-400 fill-current"/>
                                {vendor.rating.toFixed(1)}
                            </TableCell>
                        </motion.tr>
                        ))}
                        </AnimatePresence>
                    </TableBody>
                </Table>
            </ScrollArea>
        </div>
        
        {/* Order History */}
        <div className="flex flex-col">
            <h4 className="font-semibold text-base mb-4 flex items-center gap-2"><ShoppingCart className="w-5 h-5"/>Order History</h4>
             <AnimatePresence mode="wait">
             {!selectedVendor ? (
                <motion.div key="placeholder" initial={{ opacity: 0 }} animate={{ opacity: 1}} exit={{ opacity: 0}} className="flex-1 flex flex-col items-center justify-center text-muted-foreground bg-secondary/30 rounded-md border">
                    <p>Select a vendor to see their order history.</p>
                </motion.div>
             ) : (
                <motion.div key={selectedVendor.id} initial={{ opacity: 0 }} animate={{ opacity: 1}} className="flex-1">
                    <h5 className="font-semibold mb-2">{selectedVendor.name}</h5>
                     <ScrollArea className="h-[370px] border rounded-md">
                     <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Order ID</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">PO</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                             <AnimatePresence>
                                {selectedVendor.orderHistory.length > 0 ? selectedVendor.orderHistory.map(order => (
                                    <motion.tr key={order.orderId} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{opacity: 0, x: -20}}>
                                        <TableCell>
                                            <div className="font-mono text-xs">{order.orderId}</div>
                                            <div className="text-xs text-muted-foreground">{order.date}</div>
                                        </TableCell>
                                        <TableCell>₹{order.amount.toLocaleString()}</TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className={cn("text-xs", getOrderStatusBadge(order.status))}>{order.status}</Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDownloadPO(selectedVendor, order)}>
                                                <Download className="h-4 w-4"/>
                                            </Button>
                                        </TableCell>
                                    </motion.tr>
                                )) : (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center text-muted-foreground">No order history for this vendor.</TableCell>
                                    </TableRow>
                                )}
                            </AnimatePresence>
                        </TableBody>
                     </Table>
                    </ScrollArea>
                </motion.div>
             )}
            </AnimatePresence>
        </div>
      </div>
    </DashboardCard>
  );
}
