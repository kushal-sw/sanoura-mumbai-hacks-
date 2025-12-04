
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Users, PlusCircle, User, Heart, Activity, Calendar, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { DashboardCard } from '@/components/sanaura/dashboard-card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { familyMembers as initialFamilyMembers, type FamilyMember } from '@/lib/data';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

const addMemberSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters."),
    relation: z.string().min(1, "Please select a relation."),
    age: z.coerce.number().min(1, "Age must be at least 1.").max(120),
});

export default function FamilyHealth() {
    const { toast } = useToast();
    const [familyMembers, setFamilyMembers] = useState(initialFamilyMembers);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

    const form = useForm<z.infer<typeof addMemberSchema>>({
        resolver: zodResolver(addMemberSchema),
        defaultValues: { name: '', relation: '', age: '' as any },
    });

    function onSubmit(values: z.infer<typeof addMemberSchema>) {
        const newMember: FamilyMember = {
            id: `FAM-${Math.floor(Math.random() * 900) + 100}`,
            name: values.name,
            relation: values.relation,
            age: values.age,
            lastCheckup: new Date().toISOString().split('T')[0],
            criticalAlert: null,
            vitals: { heartRate: 0, bloodPressure: 'N/A' },
            upcomingAppointments: [],
        };
        setFamilyMembers(prev => [...prev, newMember]);
        toast({
            title: "✅ Member Added",
            description: `${values.name} has been added to your family profile.`,
        });
        setIsAddDialogOpen(false);
        form.reset();
    }

    return (
        <DashboardCard>
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-headline font-semibold flex items-center gap-2">
                    <Users className="w-5 h-5 text-primary" />
                    Family Health Management
                </h3>
                <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Add Member
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Add a New Family Member</DialogTitle>
                            <DialogDescription>
                               Enter the details of the family member to link their profile.
                            </DialogDescription>
                        </DialogHeader>
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                <FormField control={form.control} name="name" render={({ field }) => (
                                    <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="e.g., Aarav Kumar" {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                                <div className="grid grid-cols-2 gap-4">
                                     <FormField control={form.control} name="relation" render={({ field }) => (
                                        <FormItem><FormLabel>Relation</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger></FormControl>
                                                <SelectContent>
                                                    <SelectItem value="Husband">Husband</SelectItem>
                                                    <SelectItem value="Wife">Wife</SelectItem>
                                                    <SelectItem value="Son">Son</SelectItem>
                                                    <SelectItem value="Daughter">Daughter</SelectItem>
                                                    <SelectItem value="Father">Father</SelectItem>
                                                    <SelectItem value="Mother">Mother</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        <FormMessage /></FormItem>
                                    )} />
                                    <FormField control={form.control} name="age" render={({ field }) => (
                                        <FormItem><FormLabel>Age</FormLabel><FormControl><Input type="number" placeholder="e.g., 48" {...field} /></FormControl><FormMessage /></FormItem>
                                    )} />
                                </div>
                                <DialogFooter>
                                    <Button type="submit">Add Member</Button>
                                </DialogFooter>
                            </form>
                        </Form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence>
                    {familyMembers.map((member, index) => (
                        <motion.div
                            key={member.id}
                            layout
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.3, delay: index * 0.1 }}
                        >
                            <Dialog>
                                <DialogTrigger asChild>
                                    <button className="w-full text-left p-4 rounded-lg bg-secondary/50 hover:bg-secondary/80 border transition-all h-full flex flex-col justify-between">
                                        <div>
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <p className="font-bold text-lg">{member.name}</p>
                                                    <p className="text-sm text-muted-foreground">{member.relation} • {member.age} years</p>
                                                </div>
                                                <User className="w-5 h-5 text-muted-foreground" />
                                            </div>
                                             {member.criticalAlert && (
                                                <Badge variant="destructive" className="mt-3 flex gap-2 items-center w-fit">
                                                    <AlertTriangle className="w-3 h-3"/> {member.criticalAlert}
                                                </Badge>
                                            )}
                                        </div>
                                        <div className="mt-4 text-xs text-muted-foreground">
                                            <p>Last checkup: {member.lastCheckup}</p>
                                        </div>
                                    </button>
                                </DialogTrigger>
                                <DialogContent className="max-w-lg">
                                    <DialogHeader>
                                        <DialogTitle className="flex items-center gap-3">
                                            <User className="w-6 h-6 text-primary" />
                                            {member.name}'s Health Summary
                                        </DialogTitle>
                                        <DialogDescription>{member.relation} • {member.age} years old</DialogDescription>
                                    </DialogHeader>
                                    <Separator />
                                    <div className="space-y-4">
                                        {member.criticalAlert && (
                                            <div className="p-3 rounded-md bg-destructive/10 text-destructive-foreground border border-destructive/20 flex items-start gap-3">
                                                <AlertTriangle className="w-5 h-5 mt-1 text-destructive" />
                                                <div>
                                                    <h4 className="font-semibold">Critical Alert</h4>
                                                    <p className="text-sm">{member.criticalAlert}</p>
                                                </div>
                                            </div>
                                        )}
                                        <div className="grid grid-cols-2 gap-4 text-sm">
                                            <div className="p-3 rounded-md bg-secondary/50">
                                                <p className="font-semibold flex items-center gap-2 mb-1"><Heart className="w-4 h-4 text-red-400" /> Heart Rate</p>
                                                <p className="text-2xl font-bold">{member.vitals.heartRate} <span className="text-base text-muted-foreground">bpm</span></p>
                                            </div>
                                            <div className="p-3 rounded-md bg-secondary/50">
                                                <p className="font-semibold flex items-center gap-2 mb-1"><Activity className="w-4 h-4 text-blue-400" /> Blood Pressure</p>
                                                <p className="text-2xl font-bold">{member.vitals.bloodPressure}</p>
                                            </div>
                                        </div>
                                        <div>
                                            <h4 className="font-semibold flex items-center gap-2 mb-2"><Calendar className="w-4 h-4 text-primary" /> Upcoming Appointments</h4>
                                            {member.upcomingAppointments.length > 0 ? (
                                                <div className="space-y-2">
                                                    {member.upcomingAppointments.map((apt, i) => (
                                                        <div key={i} className="text-sm p-2 rounded-md bg-secondary/50">
                                                            <p><strong>{apt.date}</strong> with {apt.doctor}</p>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <p className="text-sm text-muted-foreground text-center py-4">No upcoming appointments.</p>
                                            )}
                                        </div>
                                    </div>
                                </DialogContent>
                            </Dialog>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </DashboardCard>
    );
}
