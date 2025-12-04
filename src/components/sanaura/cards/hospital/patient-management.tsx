
'use client';
import { useState, useMemo } from 'react';
import { Users, Search, PlusCircle, Edit, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

import { DashboardCard } from '@/components/sanaura/dashboard-card';
import { hospitalPatients as initialPatients, staffSchedule, type HospitalPatient } from '@/lib/data';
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

const patientSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters."),
    age: z.coerce.number().min(0, "Age cannot be negative."),
    gender: z.enum(['Male', 'Female']),
    assignedDoctor: z.string().min(1, "Please assign a doctor."),
    treatment: z.string().min(3, "Please enter a treatment summary."),
});

export default function PatientManagement() {
    const [patients, setPatients] = useState<HospitalPatient[]>(initialPatients);
    const [searchTerm, setSearchTerm] = useState('');
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [editingPatient, setEditingPatient] = useState<HospitalPatient | null>(null);
    const { toast } = useToast();

    const form = useForm<z.infer<typeof patientSchema>>({
        resolver: zodResolver(patientSchema),
        defaultValues: { name: '', age: 0, gender: undefined, assignedDoctor: '', treatment: '' },
    });

    const filteredPatients = useMemo(() =>
        patients.filter(p =>
            p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.assignedDoctor.toLowerCase().includes(searchTerm.toLowerCase())
        ), [searchTerm, patients]);

    const onSubmit = (values: z.infer<typeof patientSchema>) => {
        const newPatient: HospitalPatient = {
            id: `P-${Math.floor(Math.random() * 9000) + 1000}`,
            status: 'Admitted',
            ...values
        };
        setPatients(prev => [newPatient, ...prev]);
        toast({ title: "Patient Registered", description: `${values.name} has been added to the system.` });
        setIsAddDialogOpen(false);
        form.reset();
    };
    
    const handleDischarge = (patientId: string) => {
        setPatients(prev => prev.map(p => p.id === patientId ? { ...p, status: 'Discharged' } : p));
        toast({ title: "Patient Discharged", description: `Patient ${patientId} has been marked as discharged.` });
    };

    const getStatusBadge = (status: HospitalPatient['status']) => {
        switch (status) {
            case 'Admitted': return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
            case 'Under Observation': return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
            case 'Discharged': return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
        }
    };
    
    const doctors = useMemo(() => staffSchedule.filter(s => s.role.includes('Dr.')), []);

    return (
        <DashboardCard>
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-headline font-semibold flex items-center gap-2">
                    <Users className="w-5 h-5 text-primary" />
                    Patient Management
                </h3>
                <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                    <DialogTrigger asChild>
                        <Button><PlusCircle className="mr-2 h-4 w-4" /> Register New Patient</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Register New Patient</DialogTitle>
                            <DialogDescription>Enter patient details to admit them.</DialogDescription>
                        </DialogHeader>
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                <FormField control={form.control} name="name" render={({ field }) => (
                                    <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="e.g., Suresh Kumar" {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                                <div className="grid grid-cols-2 gap-4">
                                     <FormField control={form.control} name="age" render={({ field }) => (
                                        <FormItem><FormLabel>Age</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                                    )} />
                                    <FormField control={form.control} name="gender" render={({ field }) => (
                                        <FormItem><FormLabel>Gender</FormLabel>
                                            <Select onValueChange={field.onChange}><FormControl><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger></FormControl>
                                                <SelectContent><SelectItem value="Male">Male</SelectItem><SelectItem value="Female">Female</SelectItem></SelectContent>
                                            </Select>
                                        <FormMessage /></FormItem>
                                    )} />
                                </div>
                                <FormField control={form.control} name="assignedDoctor" render={({ field }) => (
                                    <FormItem><FormLabel>Assign Doctor</FormLabel>
                                        <Select onValueChange={field.onChange}><FormControl><SelectTrigger><SelectValue placeholder="Select a doctor" /></SelectTrigger></FormControl>
                                            <SelectContent>{doctors.map(doc => <SelectItem key={doc.id} value={doc.name}>{doc.name}</SelectItem>)}</SelectContent>
                                        </Select>
                                    <FormMessage /></FormItem>
                                )} />
                                 <FormField control={form.control} name="treatment" render={({ field }) => (
                                    <FormItem><FormLabel>Initial Treatment/Diagnosis</FormLabel><FormControl><Input placeholder="e.g., Observation for mild fever" {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                                <DialogFooter>
                                    <Button type="submit">Admit Patient</Button>
                                </DialogFooter>
                            </form>
                        </Form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search by patient name, ID, or doctor..." className="pl-9" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            </div>

            <ScrollArea className="h-[500px] border rounded-md">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Patient</TableHead>
                            <TableHead>Assigned Doctor</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Ongoing Treatment</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        <AnimatePresence>
                            {filteredPatients.map((patient) => (
                                <motion.tr
                                    key={patient.id}
                                    layout
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0, x: -20 }}
                                >
                                    <TableCell>
                                        <div className="font-medium">{patient.name}</div>
                                        <div className="text-xs text-muted-foreground">{patient.id} • {patient.age}y {patient.gender}</div>
                                    </TableCell>
                                    <TableCell>{patient.assignedDoctor}</TableCell>
                                    <TableCell><Badge variant="outline" className={cn('font-semibold', getStatusBadge(patient.status))}>{patient.status}</Badge></TableCell>
                                    <TableCell>{patient.treatment}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="outline" size="sm" onClick={() => handleDischarge(patient.id)} disabled={patient.status === 'Discharged'}>
                                            Discharge
                                        </Button>
                                    </TableCell>
                                </motion.tr>
                            ))}
                        </AnimatePresence>
                    </TableBody>
                </Table>
            </ScrollArea>
        </DashboardCard>
    );
}
