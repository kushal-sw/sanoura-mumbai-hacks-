
'use client';
import { useState } from 'react';
import { CalendarDays, Clock, ChevronDown } from 'lucide-react';
import { DashboardCard } from '@/components/sanaura/dashboard-card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { appointmentHistory as initialAppointmentHistory } from '@/lib/data';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { cn } from '@/lib/utils';

const specialties = [
    { value: 'Cardiologist', label: 'Cardiologist' },
    { value: 'Dermatologist', label: 'Dermatologist' },
    { value: 'General Physician', label: 'General Physician' },
    { value: 'Orthopedic', label: 'Orthopedic' },
];

const doctorsBySpecialty: Record<string, { value: string, label: string }[]> = {
    'Cardiologist': [{ value: 'Dr. Sharma', label: 'Dr. Sharma (4.8★)' }],
    'General Physician': [{ value: 'Dr. Gupta', label: 'Dr. Gupta (4.9★)' }],
    'Dermatologist': [{ value: 'Dr. Verma', label: 'Dr. Verma (4.7★)' }],
    'Orthopedic': [{ value: 'Dr. Joshi', label: 'Dr. Joshi (4.6★)' }],
};

const slots = [
    { value: 'Today, 4:00 PM', label: 'Today, 4:00 PM' },
    { value: 'Tomorrow, 11:00 AM', label: 'Tomorrow, 11:00 AM' },
    { value: 'Tomorrow, 2:00 PM', label: 'Tomorrow, 2:00 PM' },
];


export default function AppointmentBooking() {
  const { toast } = useToast();
  const [appointmentHistory, setAppointmentHistory] = useState(initialAppointmentHistory);

  const [specialty, setSpecialty] = useState('');
  const [doctor, setDoctor] = useState('');
  const [slot, setSlot] = useState('');

  const handleBooking = () => {
    if (!specialty || !doctor || !slot) {
        toast({
            variant: 'destructive',
            title: "Incomplete Details",
            description: "Please select a specialty, doctor, and slot.",
        });
        return;
    }

    const [date, time] = slot.split(', ');
    
    const newAppointment = {
        id: `APT-${Math.floor(Math.random() * 900) + 100}`,
        date,
        time,
        doctor,
        specialty,
        status: 'Upcoming' as const,
    };
    
    setAppointmentHistory(prev => [newAppointment, ...prev]);

    toast({
      title: "✅ Appointment Booked!",
      description: `Your appointment with ${doctor} is confirmed.`,
    });

    // Reset form
    setSpecialty('');
    setDoctor('');
    setSlot('');
  };
  
  const handleCancelAppointment = (appointmentId: string) => {
     setAppointmentHistory(prev => prev.map(apt => apt.id === appointmentId ? { ...apt, status: 'Canceled' } : apt));
     toast({
        variant: 'destructive',
        title: "Appointment Canceled",
        description: "Your appointment has been canceled.",
     })
  }

  const upcomingAppointments = appointmentHistory.filter(apt => apt.status === 'Upcoming');
  const pastAppointments = appointmentHistory.filter(apt => apt.status !== 'Upcoming');

  const getStatusBadge = (status: 'Upcoming' | 'Completed' | 'Canceled') => {
    switch (status) {
      case 'Upcoming':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case 'Completed':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'Canceled':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
    }
  };

  return (
    <DashboardCard>
      <h3 className="text-lg font-headline font-semibold flex items-center gap-2 mb-4">
        <CalendarDays className="w-5 h-5 text-primary" />
        Book an Appointment
      </h3>
      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium">Specialty</label>
          <Select value={specialty} onValueChange={(val) => { setSpecialty(val); setDoctor(''); }}>
            <SelectTrigger>
              <SelectValue placeholder="Select a specialty" />
            </SelectTrigger>
            <SelectContent>
              {specialties.map(spec => (
                  <SelectItem key={spec.value} value={spec.value}>{spec.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-sm font-medium">Doctor</label>
          <Select value={doctor} onValueChange={setDoctor} disabled={!specialty}>
            <SelectTrigger>
              <SelectValue placeholder="Select a doctor" />
            </SelectTrigger>
            <SelectContent>
              {(doctorsBySpecialty[specialty] || []).map(doc => (
                <SelectItem key={doc.value} value={doc.value}>{doc.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-sm font-medium">Available Slot</label>
           <Select value={slot} onValueChange={setSlot}>
            <SelectTrigger>
              <SelectValue placeholder="Select a time slot" />
            </SelectTrigger>
            <SelectContent>
                {slots.map(s => (
                    <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>
        <Button className="w-full" onClick={handleBooking}>Book Now</Button>
      </div>

      <Separator className="my-6" />

      <div>
        <h3 className="text-lg font-headline font-semibold flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-primary" />
            Your Appointments
        </h3>
        <div className="space-y-4">
            <Collapsible defaultOpen>
                <CollapsibleTrigger className="flex justify-between items-center w-full font-semibold">
                    Upcoming ({upcomingAppointments.length})
                    <ChevronDown className="w-4 h-4" />
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-2 mt-2">
                    {upcomingAppointments.length > 0 ? upcomingAppointments.map(apt => (
                        <div key={apt.id} className="p-3 bg-secondary/50 rounded-lg">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="font-semibold">{apt.specialty}</p>
                                    <p className="text-sm text-muted-foreground">with {apt.doctor}</p>
                                    <p className="text-xs text-muted-foreground">{apt.date} at {apt.time}</p>
                                </div>
                                <Badge variant="outline" className={cn(getStatusBadge(apt.status))}>{apt.status}</Badge>
                            </div>
                            {apt.status === 'Upcoming' && (
                                <div className="flex justify-end mt-2">
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button variant="destructive" size="sm" className="h-7 text-xs">Cancel</Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            This action cannot be undone. This will permanently cancel your appointment.
                                        </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                        <AlertDialogCancel>Go Back</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => handleCancelAppointment(apt.id)}>Confirm Cancellation</AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                    </AlertDialog>
                                </div>
                            )}
                        </div>
                    )) : <p className="text-sm text-muted-foreground text-center py-2">No upcoming appointments.</p>}
                </CollapsibleContent>
            </Collapsible>

            <Collapsible>
                <CollapsibleTrigger className="flex justify-between items-center w-full font-semibold">
                    Past ({pastAppointments.length})
                    <ChevronDown className="w-4 h-4" />
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-2 mt-2">
                     {pastAppointments.length > 0 ? pastAppointments.map(apt => (
                        <div key={apt.id} className="p-3 bg-secondary/50 rounded-lg opacity-70">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="font-semibold">{apt.specialty}</p>
                                    <p className="text-sm text-muted-foreground">with {apt.doctor}</p>
                                    <p className="text-xs text-muted-foreground">{apt.date}</p>
                                </div>
                                <Badge variant="outline" className={cn(getStatusBadge(apt.status))}>{apt.status}</Badge>
                            </div>
                        </div>
                    )) : <p className="text-sm text-muted-foreground text-center py-2">No past appointments.</p>}
                </CollapsibleContent>
            </Collapsible>
        </div>
      </div>
    </DashboardCard>
  );
}
