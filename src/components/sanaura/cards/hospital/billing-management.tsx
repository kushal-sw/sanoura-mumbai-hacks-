
'use client';
import { useState, useMemo } from 'react';
import { CreditCard, Search, PlusCircle, Upload, FileText, Send, Printer } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

import { DashboardCard } from '@/components/sanaura/dashboard-card';
import { hospitalBills as initialBills, hospitalPatients, type HospitalBill } from '@/lib/data';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Textarea } from '@/components/ui/textarea';
import { generateBillHTML } from '@/lib/reports';

const billSchema = z.object({
    patientId: z.string().min(1, "Please select a patient."),
    amount: z.coerce.number().min(1, "Amount must be greater than 0."),
    details: z.string().min(5, "Please provide bill details."),
});

export default function BillingManagement() {
    const [bills, setBills] = useState<HospitalBill[]>(initialBills);
    const [searchTerm, setSearchTerm] = useState('');
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const { toast } = useToast();

    const form = useForm<z.infer<typeof billSchema>>({
        resolver: zodResolver(billSchema),
        defaultValues: { patientId: '', amount: 0, details: '' },
    });

    const filteredBills = useMemo(() =>
        bills.filter(b =>
            b.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            b.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            b.patientId.toLowerCase().includes(searchTerm.toLowerCase())
        ), [searchTerm, bills]);
        
    const onSubmit = (values: z.infer<typeof billSchema>) => {
        const patient = hospitalPatients.find(p => p.id === values.patientId);
        if (!patient) return;

        const newBill: HospitalBill = {
            id: `BILL-${Math.floor(Math.random() * 9000) + 1000}`,
            patientId: values.patientId,
            patientName: patient.name,
            amount: values.amount,
            date: new Date().toISOString().split('T')[0],
            status: 'Pending',
        };
        setBills(prev => [newBill, ...prev]);
        toast({ title: "Bill Generated", description: `A new bill has been created for ${patient.name}.` });
        setIsAddDialogOpen(false);
        form.reset();
    };

    const handleMarkAsPaid = (billId: string) => {
        setBills(prev => prev.map(b => b.id === billId ? { ...b, status: 'Paid', paymentMethod: 'Card' } : b)); // Default to Card for simulation
        toast({ title: "Bill Paid", description: `Bill ${billId} has been marked as paid.` });
    };

    const handleViewBill = (bill: HospitalBill) => {
        const patient = hospitalPatients.find(p => p.id === bill.patientId);
        if (!patient) {
            toast({ variant: 'destructive', title: 'Patient not found' });
            return;
        }

        const billHtml = generateBillHTML(bill, patient);
        const printWindow = window.open('', '', 'height=800,width=800');
        if (printWindow) {
            printWindow.document.write(billHtml);
            printWindow.document.close();
            printWindow.focus();
            setTimeout(() => {
                printWindow.print();
                printWindow.close();
            }, 250);
        }
    };

    const getStatusContent = (bill: HospitalBill) => {
        const { status, paymentMethod, insuranceCoverage } = bill;
        const style = getStatusStyle(status);
        let text = status;

        if (status === 'Paid') {
            if (paymentMethod === 'Insurance') {
                text = `Paid (Insurance ${insuranceCoverage}%)`;
            } else if (paymentMethod) {
                text = `Paid (${paymentMethod})`;
            }
        }

        return <Badge variant="outline" className={cn('font-semibold whitespace-nowrap', style.badge)}>{text}</Badge>;
    };

    const getStatusStyle = (status: HospitalBill['status']) => {
        switch (status) {
            case 'Pending': return {
                badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
                row: 'bg-amber-900/10 hover:bg-amber-900/20',
            };
            case 'Paid': return {
                badge: 'bg-green-500/20 text-green-300 border-green-500/30',
                row: 'opacity-70',
            };
            case 'Overdue': return {
                badge: 'bg-red-500/20 text-red-300 border-red-500/30',
                row: 'bg-red-900/20 hover:bg-red-900/30',
            };
        }
    };
    
    return (
        <DashboardCard>
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-headline font-semibold flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-primary" />
                    Billing Management
                </h3>
                <div className="flex gap-2">
                    <Dialog>
                        <DialogTrigger asChild>
                             <Button variant="outline"><Upload className="mr-2 h-4 w-4" /> Upload for Reimbursement</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Upload Invoices for Govt. Reimbursement</DialogTitle>
                                <DialogDescription>Select invoices and upload necessary documents for government reimbursement claims.</DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                                <div className="p-4 border-2 border-dashed rounded-lg text-center cursor-pointer hover:bg-secondary/50">
                                    <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
                                    <p className="mt-2 text-sm text-muted-foreground">Click or drag files here to upload</p>
                                    <Input id="invoice-upload" type="file" className="hidden" multiple />
                                </div>
                                <Textarea placeholder="Add a comment for the reviewing officer..."/>
                            </div>
                            <DialogFooter>
                                <Button className="w-full" onClick={() => toast({ title: "Invoices Submitted", description: "Your invoices have been sent for reimbursement review."})}>
                                    <Send className="mr-2 h-4 w-4"/> Submit to Government Portal
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                    <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                        <DialogTrigger asChild>
                            <Button><PlusCircle className="mr-2 h-4 w-4" /> Create New Bill</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Create New Bill</DialogTitle>
                            </DialogHeader>
                            <Form {...form}>
                                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                    <FormField control={form.control} name="patientId" render={({ field }) => (
                                        <FormItem><FormLabel>Select Patient</FormLabel>
                                            <Select onValueChange={field.onChange}><FormControl><SelectTrigger><SelectValue placeholder="Select a patient..." /></SelectTrigger></FormControl>
                                                <SelectContent>{hospitalPatients.filter(p=> p.status !== 'Discharged').map(p => <SelectItem key={p.id} value={p.id}>{p.name} ({p.id})</SelectItem>)}</SelectContent>
                                            </Select>
                                        <FormMessage /></FormItem>
                                    )} />
                                    <FormField control={form.control} name="amount" render={({ field }) => (
                                        <FormItem><FormLabel>Amount (₹)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                                    )} />
                                    <FormField control={form.control} name="details" render={({ field }) => (
                                        <FormItem><FormLabel>Bill Details</FormLabel><FormControl><Textarea placeholder="e.g., ICU charges, medication, etc." {...field} /></FormControl><FormMessage /></FormItem>
                                    )} />
                                    <DialogFooter>
                                        <Button type="submit">Generate Bill</Button>
                                    </DialogFooter>
                                </form>
                            </Form>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search by patient name or bill ID..." className="pl-9" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            </div>

            <ScrollArea className="h-[500px] border rounded-md">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Bill ID</TableHead>
                            <TableHead>Patient</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        <AnimatePresence>
                            {filteredBills.map((bill) => {
                                const statusStyle = getStatusStyle(bill.status);
                                return (
                                <motion.tr
                                    key={bill.id}
                                    layout
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className={cn(statusStyle.row)}
                                >
                                    <TableCell className="font-mono text-xs">{bill.id}</TableCell>
                                    <TableCell>
                                        <div className="font-medium">{bill.patientName}</div>
                                        <div className="text-xs text-muted-foreground">{bill.patientId}</div>
                                    </TableCell>
                                    <TableCell>{bill.date}</TableCell>
                                    <TableCell>₹{bill.amount.toLocaleString()}</TableCell>
                                    <TableCell>{getStatusContent(bill)}</TableCell>
                                    <TableCell className="text-right space-x-2">
                                        <Button variant="ghost" size="sm" onClick={() => handleViewBill(bill)}>
                                            <Printer className="mr-2 h-4 w-4"/> View
                                        </Button>
                                        <Button variant="outline" size="sm" onClick={() => handleMarkAsPaid(bill.id)} disabled={bill.status === 'Paid'}>
                                            Mark as Paid
                                        </Button>
                                    </TableCell>
                                </motion.tr>
                            )})}
                        </AnimatePresence>
                    </TableBody>
                </Table>
                 {filteredBills.length === 0 && (
                    <div className="text-center p-8 text-muted-foreground">
                        <p>No bills found.</p>
                    </div>
                )}
            </ScrollArea>
        </DashboardCard>
    );
}
