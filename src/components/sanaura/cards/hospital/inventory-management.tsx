'use client';

import { useState } from 'react';
import { Package, Loader2, PlusCircle, Trash2, FileText, Send, Bot } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { DashboardCard } from '@/components/sanaura/dashboard-card';
import { inventory as initialInventory, vendorData } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { getPredictiveResourceNeeds } from '@/lib/actions';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { generatePurchaseOrderHTML } from '@/lib/reports';
import type { Vendor } from '@/lib/data';
import { Checkbox } from '@/components/ui/checkbox';

type OrderItem = {
    name: string;
    quantity: number;
    price: number;
};

type ManualOrderItem = {
    name: string;
    quantity: number;
    checked: boolean;
};

export default function InventoryManagement() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  
  const [draftOrder, setDraftOrder] = useState<OrderItem[]>([]);
  const [manualOrderItems, setManualOrderItems] = useState<ManualOrderItem[]>(
    initialInventory.map(item => ({ name: item.name, quantity: 1, checked: false }))
  );
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);

  const handleAIOrder = async () => {
    setIsLoading(true);
    toast({ title: "🤖 Inventory Auto-Order Agent is working...", description: "Predicting resource needs based on current usage patterns." });
    try {
      const result = await getPredictiveResourceNeeds();
      const aiOrderItems: OrderItem[] = result.recommendedOrders.map(({ name, quantity }) => {
          const itemData = initialInventory.find(i => i.name === name);
          return { name, quantity, price: itemData?.price || 0 };
      });
      setDraftOrder(aiOrderItems);
      toast({
        title: "✅ AI Analysis Complete",
        description: "Agent has added recommended orders to your draft.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "❌ Error",
        description: "Agent could not get AI prediction. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleManualItemChange = (index: number, field: 'checked' | 'quantity', value: boolean | number) => {
    const newItems = [...manualOrderItems];
    if (field === 'checked') {
        newItems[index].checked = value as boolean;
    } else if (field === 'quantity') {
        newItems[index].quantity = value as number;
    }
    setManualOrderItems(newItems);
  };

  const handleAddSelectedToDraft = () => {
    const itemsToAdd = manualOrderItems.filter(item => item.checked && item.quantity > 0);
    if (itemsToAdd.length === 0) {
        toast({ variant: 'destructive', title: 'No Items Selected', description: 'Please select items and specify quantities.' });
        return;
    }

    setDraftOrder(prev => {
        const newDraft = [...prev];
        itemsToAdd.forEach(itemToAdd => {
            const itemData = initialInventory.find(i => i.name === itemToAdd.name);
            if (!itemData) return;

            const existingItemIndex = newDraft.findIndex(draftItem => draftItem.name === itemToAdd.name);
            if (existingItemIndex > -1) {
                newDraft[existingItemIndex].quantity += itemToAdd.quantity;
            } else {
                newDraft.push({ name: itemToAdd.name, quantity: itemToAdd.quantity, price: itemData.price });
            }
        });
        return newDraft;
    });

    // Reset manual order form
    setManualOrderItems(initialInventory.map(item => ({ name: item.name, quantity: 1, checked: false })));
    toast({ title: "Items Added", description: `${itemsToAdd.length} item(s) have been added to your draft.` });
  };


  const handleRemoveItem = (itemName: string) => {
      setDraftOrder(prev => prev.filter(item => item.name !== itemName));
  };
  
  const totalCost = draftOrder.reduce((acc, item) => acc + (item.quantity * item.price), 0);

  const handleSendOrder = () => {
      if (!selectedVendor) {
          toast({ variant: 'destructive', title: 'No Vendor Selected', description: 'Please select a vendor to send the order to.'});
          return;
      }
      
      const newOrder = {
        orderId: `PO-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        amount: totalCost,
        deliveryDate: 'Pending',
        status: 'Pending' as const,
        items: draftOrder,
      }

      const poHtml = generatePurchaseOrderHTML(selectedVendor, newOrder);
      const printWindow = window.open('', '', 'height=800,width=800');
      if (printWindow) {
        printWindow.document.write(poHtml);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
            printWindow.print();
            printWindow.close();
        }, 250);
      }

      toast({ title: "✅ Order Sent & PO Generated!", description: `Purchase Order sent to ${selectedVendor.name}.`});
      setDraftOrder([]);
      setSelectedVendor(null);
  };

  return (
    <DashboardCard>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-headline font-semibold flex items-center gap-2">
          <Package className="w-5 h-5 text-primary" />
          Purchase Orders
        </h3>
        <Button size="sm" onClick={handleAIOrder} disabled={isLoading}>
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Bot className="w-4 h-4 mr-2" />}
          AI Auto-Order
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <h4 className="font-semibold">Create Manual Order</h4>
          <div className="p-4 rounded-md bg-secondary/50 border space-y-3">
             <ScrollArea className="h-48 pr-3">
                 <div className="space-y-3">
                    {manualOrderItems.map((item, index) => (
                        <div key={item.name} className="flex items-center gap-3">
                            <Checkbox 
                                id={`item-${index}`} 
                                checked={item.checked} 
                                onCheckedChange={(checked) => handleManualItemChange(index, 'checked', !!checked)}
                            />
                            <label htmlFor={`item-${index}`} className="flex-1 text-sm">{item.name}</label>
                            <Input 
                                type="number" 
                                className="w-20 h-8"
                                value={item.quantity}
                                onChange={(e) => handleManualItemChange(index, 'quantity', parseInt(e.target.value) || 0)}
                                min="1"
                                disabled={!item.checked}
                            />
                        </div>
                    ))}
                </div>
            </ScrollArea>
             <Button className="w-full" onClick={handleAddSelectedToDraft}>
                <PlusCircle className="mr-2 h-4 w-4" /> Add Selected to Draft
              </Button>
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="font-semibold">Draft Purchase Order</h4>
          <div className="p-4 rounded-md bg-secondary/50 border min-h-[250px] flex flex-col">
            <AnimatePresence>
              {draftOrder.length === 0 ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 flex flex-col items-center justify-center text-muted-foreground text-center">
                  <FileText className="w-10 h-10 mb-2" />
                  <p>Your draft order is empty.</p>
                  <p className="text-xs">Use AI Auto-Order or add items manually.</p>
                </motion.div>
              ) : (
                <ScrollArea className="h-48 flex-1">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item</TableHead>
                        <TableHead>Qty</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {draftOrder.map(item => (
                        <TableRow key={item.name}>
                          <TableCell>{item.name}</TableCell>
                          <TableCell>{item.quantity}</TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleRemoveItem(item.name)}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              )}
            </AnimatePresence>
            <Separator className="my-4" />
            <div className="flex justify-between items-center font-bold">
              <span>Total Items:</span>
              <span>{draftOrder.reduce((acc, item) => acc + item.quantity, 0)}</span>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button className="w-full mt-4" disabled={draftOrder.length === 0}>Generate Purchase Order</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Finalize Purchase Order</AlertDialogTitle>
                  <AlertDialogDescription>Review the order details and select a vendor before sending.</AlertDialogDescription>
                </AlertDialogHeader>
                <div className="max-h-80 overflow-y-auto pr-2 space-y-4">
                  <Table>
                    <TableHeader><TableRow><TableHead>Item</TableHead><TableHead>Quantity</TableHead><TableHead className="text-right">Est. Cost</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {draftOrder.map(item => (
                        <TableRow key={item.name}>
                          <TableCell>{item.name}</TableCell>
                          <TableCell>{item.quantity}</TableCell>
                          <TableCell className="text-right">₹{(item.quantity * item.price).toLocaleString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  <Separator />
                  <div className="text-right font-bold text-lg">
                    Total Estimated Cost: ₹{totalCost.toLocaleString()}
                  </div>
                  <Separator />
                  <div>
                    <label className="font-semibold text-sm">Select Vendor</label>
                    <Select onValueChange={(vendorName) => {
                        const vendor = vendorData.find(v => v.name === vendorName);
                        setSelectedVendor(vendor || null);
                    }}>
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Choose a vendor..." />
                      </SelectTrigger>
                      <SelectContent>
                        {vendorData.filter(v => v.status === 'Active').map(v => (
                          <SelectItem key={v.id} value={v.name}>{v.name} ({v.category})</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleSendOrder}>
                    <Send className="mr-2 h-4 w-4" /> Send Order & Export
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </div>
    </DashboardCard>
  );
}