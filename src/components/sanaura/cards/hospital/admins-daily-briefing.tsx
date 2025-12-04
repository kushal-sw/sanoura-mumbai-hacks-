
'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Sparkles, Server, Truck, FileText, AlertTriangle, Package, Check, X, Plane, Bell, Send } from 'lucide-react';
import { getAdminsDailyBriefing } from '@/lib/actions';
import type { AdminsDailyBriefingOutput } from '@/ai/schemas/admins-daily-briefing';
import { staffSchedule as initialStaffSchedule, type StaffMember, vendorData, inventory as stockInventory } from '@/lib/data';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { getPredictiveResourceNeeds } from '@/lib/actions';

type EnrichedBriefing = Omit<AdminsDailyBriefingOutput, 'operationalAlerts'> & {
    operationalAlerts: { text: string; item: string | null }[];
};


type AdminsDailyBriefingProps = {
    setActiveTab: (tabId: string) => void;
};

type EventType = 'surgery' | 'inspection' | null;

export default function AdminsDailyBriefing({ setActiveTab }: AdminsDailyBriefingProps) {
    const [briefing, setBriefing] = useState<EnrichedBriefing | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { toast } = useToast();
    const [staffSchedule, setStaffSchedule] = useState<StaffMember[]>(initialStaffSchedule);
    const [isEventDialogOpen, setIsEventDialogOpen] = useState(false);
    const [selectedEventType, setSelectedEventType] = useState<EventType>(null);
    const [isAutoOrdering, setIsAutoOrdering] = useState(false);


    const pendingLeaveRequests = useMemo(() => {
        return staffSchedule.flatMap(staff => 
            staff.leaveHistory
                .filter(l => l.status === 'Pending')
                .map(l => ({ ...l, staffName: staff.name, staffRole: staff.role, staffId: staff.id }))
        );
    }, [staffSchedule]);

    const handleLeaveAction = (staffId: string, leaveId: string, newStatus: 'Approved' | 'Rejected') => {
        setStaffSchedule(prev => prev.map(staff => {
            if (staff.id === staffId) {
                return {
                    ...staff,
                    leaveHistory: staff.leaveHistory.map(leave => 
                        leave.id === leaveId ? { ...leave, status: newStatus } : leave
                    )
                };
            }
            return staff;
        }));

        toast({
            title: `✅ Leave Request ${newStatus}`,
            description: `The leave request has been ${newStatus.toLowerCase()}.`,
        });
    };
    
    const openEventDialog = (eventText: string) => {
        if (eventText.toLowerCase().includes('surgery')) {
            setSelectedEventType('surgery');
        } else if (eventText.toLowerCase().includes('inspection')) {
            setSelectedEventType('inspection');
        }
        setIsEventDialogOpen(true);
    };

    const handleConfirmEventAction = () => {
        if (!selectedEventType) return;

        const toastDescription = selectedEventType === 'surgery'
            ? 'Surgical team has been notified for preparation.'
            : 'All department heads have been alerted for the inspection.';

        toast({
            title: '✅ Alert Dispatched',
            description: toastDescription,
        });
        
        setIsEventDialogOpen(false);
        setSelectedEventType(null);
    };

    const eventAlertContent = useMemo(() => {
        if (!selectedEventType) return { title: '', description: '', personnel: [] };

        if (selectedEventType === 'surgery') {
            return {
                title: 'Notify Surgical Team',
                description: 'This will send an alert to all relevant surgical staff to prepare for the upcoming procedure.',
                personnel: staffSchedule.filter(s => s.role.includes('Surgeon') || s.role.includes('Surgical Nurse'))
            };
        }
        
        if (selectedEventType === 'inspection') {
            return {
                title: 'Alert Department Heads',
                description: 'This will send a notification to all department heads regarding the health ministry inspection.',
                personnel: staffSchedule.filter(s => s.role.includes('Senior') || s.role.includes('Head'))
            };
        }
        
        return { title: '', description: '', personnel: [] };
    }, [selectedEventType, staffSchedule]);

    useEffect(() => {
        async function fetchBriefing() {
            setIsLoading(true);
            setError(null);
            try {
                const result = await getAdminsDailyBriefing(pendingLeaveRequests.length);
                setBriefing(result);
            } catch (e) {
                setError('Could not load your daily briefing.');
                console.error(e);
            } finally {
                setIsLoading(false);
            }
        }

        fetchBriefing();
    }, [pendingLeaveRequests.length]);

    const handleAutoOrder = async (itemName: string | null) => {
        if (!itemName) {
            toast({ variant: 'destructive', title: 'Auto-Order Failed', description: 'Could not identify the item from the alert.' });
            return;
        }

        setIsAutoOrdering(true);
        toast({ title: '🤖 AI Auto-Order Initialized', description: `Predicting resource needs for ${itemName}...` });
        
        try {
            // 1. Run AI prediction for quantity
            const predictionResult = await getPredictiveResourceNeeds();
            const recommendedOrder = predictionResult.recommendedOrders.find(o => o.name === itemName);
            const quantity = recommendedOrder ? recommendedOrder.quantity : 500; // Fallback to 500

            // 2. Find item data (price, etc.)
            const itemData = stockInventory.find(i => i.name === itemName);
            if (!itemData || itemData.price == null) {
                throw new Error(`Missing stock/price settings for ${itemName}`);
            }

            // 3. Select best vendor
            const bestVendor = vendorData
                .filter(v => v.category === 'Consumables' && v.status === 'Active')
                .sort((a, b) => b.rating - a.rating)[0];
            
            if (!bestVendor) {
                throw new Error('No active consumables vendor found.');
            }

            // 4. Create new order object
            const newOrder = {
                orderId: `PO-AI-${Date.now().toString().slice(-6)}`,
                date: new Date().toISOString().split('T')[0],
                amount: itemData.price * quantity,
                deliveryDate: 'Pending ETA',
                status: 'Pending' as const,
                items: [{ name: itemName, quantity, price: itemData.price }],
            };

            // 5. Add order to the vendor's history (simulation)
            const vendorIndex = vendorData.findIndex(v => v.id === bestVendor.id);
            if (vendorIndex > -1) {
                // This direct mutation is for simulation purposes.
                // In a real app, this would be an API call or state management action.
                vendorData[vendorIndex].orderHistory.unshift(newOrder);
            }
            
            setBriefing(prev => {
                if (!prev) return null;
                return {
                    ...prev,
                    operationalAlerts: prev.operationalAlerts.filter(a => a.item !== itemName)
                };
            });

            toast({
                title: '✅ AI Order Placed!',
                description: `${quantity} units of ${itemName} ordered from ${bestVendor.name}.`,
            });
            
            // 6. Navigate to vendors tab to see the new order
            setActiveTab('vendors');

        } catch (error: any) {
            console.error(error);
            toast({
                variant: "destructive",
                title: `Auto-order failed for ${itemName}.`,
                description: error.message || "Could not process the order.",
            });
        } finally {
            setIsAutoOrdering(false);
        }
    };


    const handleAlertClick = (alert: { text: string, item: string | null }) => {
        if (alert.item) {
            handleAutoOrder(alert.item);
        } else if (alert.text.toLowerCase().includes('icu')) {
            setActiveTab('beds');
        }
    };

    return (
        <div className="relative p-6 rounded-lg bg-gradient-to-br from-primary/20 via-background to-background border border-primary/30">
            <h3 className="font-headline text-xl font-semibold mb-4 flex items-center gap-2">
               <Sparkles className="w-5 h-5 text-accent" />
               Good Morning! Here's your admin briefing:
            </h3>
            <AnimatePresence mode="wait">
                {isLoading && (
                    <motion.div
                        key="loading"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex items-center justify-center min-h-[150px] text-muted-foreground"
                    >
                        <Loader2 className="w-6 h-6 animate-spin mr-3" />
                        <p>AI is preparing your briefing...</p>
                    </motion.div>
                )}
                {error && (
                     <motion.div
                        key="error"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex items-center justify-center min-h-[150px] text-destructive"
                    >
                       <p>{error}</p>
                    </motion.div>
                )}
                {briefing && (
                    <motion.div
                        key="briefing"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="grid grid-cols-1 md:grid-cols-3 gap-6"
                    >
                        <div className="space-y-3">
                            <h4 className="font-semibold flex items-center gap-2 text-red-400"><AlertTriangle className="w-5 h-5" /> Operational Alerts</h4>
                             <div className="space-y-2">
                                {briefing.operationalAlerts.length > 0 ? briefing.operationalAlerts.map((alert, index) => (
                                     <div key={index} className="w-full text-left p-3 bg-secondary/50 rounded-md">
                                        <p className="font-bold">{alert.text}</p>
                                        <div className="mt-2 flex gap-2">
                                            {alert.item && (
                                                <Button size="sm" className="h-7 text-xs" onClick={() => handleAlertClick(alert)} disabled={isAutoOrdering}>
                                                    {isAutoOrdering ? <Loader2 className="mr-2 h-3 w-3 animate-spin"/> : <Package className="mr-2 h-3 w-3" />}
                                                    Auto-Order
                                                </Button>
                                            )}
                                            {alert.text.toLowerCase().includes('icu') && (
                                                 <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => setActiveTab('beds')}>
                                                    View Beds
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                )) : <p className="text-sm text-muted-foreground p-3 bg-secondary/50 rounded-md">No critical alerts. All systems nominal.</p>}
                            </div>
                        </div>
                        <div className="space-y-3">
                            <h4 className="font-semibold flex items-center gap-2 text-blue-400"><Truck className="w-5 h-5" /> Key Events</h4>
                             <div className="space-y-2">
                                {briefing.keyEvents.length > 0 ? briefing.keyEvents.map((event, index) => (
                                    <div key={index} className="w-full text-left p-3 bg-secondary/50 rounded-md">
                                        <p className="font-bold">{event}</p>
                                        <Button size="sm" variant="outline" className="h-7 text-xs mt-2" onClick={() => openEventDialog(event)}>
                                            <Bell className="mr-2 h-3 w-3" /> 
                                            {event.toLowerCase().includes('surgery') ? 'Notify Surgical Team' : 'Alert Dept. Heads'}
                                        </Button>
                                    </div>
                                )) : <p className="text-sm text-muted-foreground p-3 bg-secondary/50 rounded-md">No key events scheduled.</p>}
                            </div>
                        </div>
                        <div className="space-y-3">
                           <h4 className="font-semibold flex items-center gap-2 text-purple-400"><FileText className="w-5 h-5" /> Priority Task</h4>
                           <Dialog>
                                <DialogTrigger asChild>
                                    <button disabled={pendingLeaveRequests.length === 0} className="w-full text-left p-3 bg-secondary/50 rounded-md hover:bg-secondary/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                        <p className="font-bold">{briefing.priorityTask}</p>
                                        {briefing.taskBadge && <Badge className="mt-2">{briefing.taskBadge}</Badge>}
                                    </button>
                                </DialogTrigger>
                                <DialogContent className="max-w-xl">
                                    <DialogHeader>
                                        <DialogTitle>Pending Staff Leave Requests</DialogTitle>
                                        <DialogDescription>
                                            Review and respond to the following leave requests.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <ScrollArea className="h-80">
                                        <div className="space-y-4 pr-4">
                                            <AnimatePresence>
                                            {pendingLeaveRequests.length > 0 ? pendingLeaveRequests.map(request => (
                                                <motion.div
                                                    key={request.id}
                                                    layout
                                                    initial={{ opacity: 0, y: 10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, x: -20, transition: { duration: 0.2 } }}
                                                    className="p-4 border rounded-lg bg-background"
                                                >
                                                    <div className="flex justify-between items-start">
                                                        <div>
                                                            <p className="font-semibold">{request.staffName}</p>
                                                            <p className="text-sm text-muted-foreground">{request.staffRole}</p>
                                                        </div>
                                                        <Badge variant="outline" className="capitalize">
                                                            <Plane className="w-3 h-3 mr-1.5" />
                                                            {request.type}
                                                        </Badge>
                                                    </div>
                                                    <Separator className="my-2" />
                                                    <p className="text-sm"><strong>Date:</strong> {request.date}</p>
                                                    <p className="text-sm text-muted-foreground italic mt-1">"{request.reason}"</p>
                                                    <div className="flex justify-end gap-2 mt-3">
                                                        <Button size="sm" variant="outline" className="border-red-500/50 text-red-400 hover:bg-red-500/10 hover:text-red-300" onClick={() => handleLeaveAction(request.staffId, request.id, 'Rejected')}>
                                                            <X className="mr-2 h-4 w-4" />
                                                            Decline
                                                        </Button>
                                                        <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleLeaveAction(request.staffId, request.id, 'Approved')}>
                                                            <Check className="mr-2 h-4 w-4" />
                                                            Approve
                                                        </Button>
                                                    </div>
                                                </motion.div>
                                            )) : (
                                                <div className="text-center py-10 text-muted-foreground">
                                                    <p>No pending leave requests.</p>
                                                </div>
                                            )}
                                            </AnimatePresence>
                                        </div>
                                    </ScrollArea>
                                </DialogContent>
                           </Dialog>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

             <Dialog open={isEventDialogOpen} onOpenChange={setIsEventDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{eventAlertContent.title}</DialogTitle>
                        <DialogDescription>{eventAlertContent.description}</DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        <h4 className="font-semibold mb-2">Personnel to be Notified:</h4>
                        <ScrollArea className="h-48 border rounded-md p-2">
                           <ul className="space-y-1">
                                {eventAlertContent.personnel.map(p => (
                                    <li key={p.id} className="text-sm p-2 bg-secondary/50 rounded-md flex justify-between">
                                        <span>{p.name}</span>
                                        <span className="text-muted-foreground">{p.role}</span>
                                    </li>
                                ))}
                           </ul>
                        </ScrollArea>
                    </div>
                    <DialogFooter>
                         <DialogClose asChild>
                            <Button variant="outline">Cancel</Button>
                        </DialogClose>
                        <Button onClick={handleConfirmEventAction}>
                            <Send className="mr-2 h-4 w-4" />
                            Confirm & Send Alert
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
