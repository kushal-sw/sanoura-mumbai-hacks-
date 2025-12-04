
'use client';
import { useState, useMemo, useEffect } from 'react';
import { ClipboardCheck, Filter, Clock, Plane, FileText, Check, X, CheckCircle, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { DashboardCard } from '@/components/sanaura/dashboard-card';
import { staffSchedule as initialStaffSchedule } from '@/lib/data';
import type { StaffMember } from '@/lib/data';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { DayPicker } from 'react-day-picker';

const statusColors = {
  'on-duty': 'bg-green-500',
  'on-break': 'bg-amber-500',
  'on-lunch': 'bg-sky-500',
  'off-duty': 'bg-slate-500',
};

const departments = ['All', 'Cardiology', 'ICU', 'Pediatrics', 'Emergency'];

const leaveStatusColors: { [key: string]: string } = {
    'Approved': 'text-green-500',
    'Pending': 'text-amber-500',
    'Rejected': 'text-red-500'
}

export default function StaffAttendance() {
  const [staffSchedule, setStaffSchedule] = useState<StaffMember[]>(initialStaffSchedule);
  const [filter, setFilter] = useState('All');
  const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null);
  const { toast } = useToast();

  const filteredStaff = useMemo(() => {
    if (filter === 'All') {
      return staffSchedule;
    }
    return staffSchedule.filter((staff) => staff.department === filter);
  }, [filter, staffSchedule]);
  
  useEffect(() => {
    if (selectedStaff) {
      const updatedStaff = staffSchedule.find(s => s.id === selectedStaff.id);
      setSelectedStaff(updatedStaff || null);
    }
  }, [staffSchedule, selectedStaff]);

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
  }

  const pendingRequests = useMemo(() => {
    return selectedStaff?.leaveHistory.filter(l => l.status === 'Pending') || [];
  }, [selectedStaff]);

  const handleAttendanceConfirmation = (staffId: string) => {
    setStaffSchedule(prev => prev.map(staff => 
        staff.id === staffId ? { ...staff, attendanceConfirmed: true } : staff
    ));
    toast({
        title: "Attendance Confirmed",
        description: `Attendance for ${staffSchedule.find(s=>s.id === staffId)?.name} has been confirmed for today.`,
    });
  };

  const attendanceModifiers = useMemo(() => {
    if (!selectedStaff) return { present: [], absent: [], leave: [] };
    
    const presentDays = selectedStaff.punchHistory.map(p => new Date(p.date));
    const leaveDays = selectedStaff.leaveHistory
        .filter(l => l.status === 'Approved')
        .map(l => new Date(l.date));

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const absentDays: Date[] = [];
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    
    for (let d = new Date(firstDayOfMonth); d <= today; d.setDate(d.getDate() + 1)) {
        const dayOfWeek = d.getDay();
        const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
        if (isWeekend) continue;

        const isPresent = presentDays.some(p => p.getTime() === d.getTime());
        const isOnLeave = leaveDays.some(l => l.getTime() === d.getTime());

        if (!isPresent && !isOnLeave) {
            absentDays.push(new Date(d));
        }
    }
    
    return {
      present: presentDays,
      leave: leaveDays,
      absent: absentDays,
    };
  }, [selectedStaff]);


  return (
    <DashboardCard>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-headline font-semibold flex items-center gap-2">
          <ClipboardCheck className="w-5 h-5 text-primary" />
          Real-Time Staff Attendance
        </h3>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              <Filter className="mr-2 h-4 w-4" />
              Filter Dept
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Filter by Department</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {departments.map((dept) => (
              <DropdownMenuCheckboxItem
                key={dept}
                checked={filter === dept}
                onCheckedChange={() => setFilter(dept)}
              >
                {dept}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <ScrollArea className="h-[450px]">
        <div className="space-y-3 pr-4">
          <AnimatePresence>
            {filteredStaff.map((staff) => (
              <motion.div
                key={staff.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20, transition: { duration: 0.2 } }}
                className="p-4 rounded-lg bg-secondary/50"
              >
                <div className="flex items-start justify-between">
                    <div>
                        <p className="font-semibold">{staff.name}</p>
                        <p className="text-sm text-muted-foreground">{staff.role}</p>
                    </div>
                     <div className="flex gap-2">
                        {staff.status === 'on-duty' && !staff.attendanceConfirmed && (
                            <Button size="sm" className="h-8 text-xs bg-green-600 hover:bg-green-700" onClick={() => handleAttendanceConfirmation(staff.id)}>
                                <CheckCircle className="w-4 h-4 mr-1"/> Confirm
                            </Button>
                        )}
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button variant="outline" size="sm" className="h-8" onClick={() => setSelectedStaff(staff)}>
                                    View Details
                                </Button>
                            </DialogTrigger>
                            {selectedStaff && selectedStaff.id === staff.id && (
                            <DialogContent className="max-w-2xl">
                                    <DialogHeader>
                                        <DialogTitle>Attendance Details: {selectedStaff.name}</DialogTitle>
                                    </DialogHeader>
                                    <Tabs defaultValue="calendar">
                                        <TabsList className="grid w-full grid-cols-4">
                                            <TabsTrigger value="calendar"><Calendar className="w-4 h-4 mr-2" />Calendar</TabsTrigger>
                                            <TabsTrigger value="history"><Clock className="w-4 h-4 mr-2" />Punch History</TabsTrigger>
                                            <TabsTrigger value="leave"><Plane className="w-4 h-4 mr-2" />Leave History</TabsTrigger>
                                            <TabsTrigger value="requests"><FileText className="w-4 h-4 mr-2" />Leave Requests</TabsTrigger>
                                        </TabsList>
                                        <TabsContent value="calendar" className="mt-4">
                                            <div className="flex justify-center">
                                                <CalendarComponent
                                                    mode="single"
                                                    selected={new Date()}
                                                    month={new Date()}
                                                    onMonthChange={() => {}}
                                                    className="rounded-md border"
                                                    modifiers={{ 
                                                        present: attendanceModifiers.present,
                                                        absent: attendanceModifiers.absent,
                                                        leave: attendanceModifiers.leave,
                                                        weekend: { daysOfWeek: [0, 6] }
                                                    }}
                                                    modifiersClassNames={{
                                                        present: 'day-present',
                                                        absent: 'day-absent',
                                                        leave: 'day-leave',
                                                        weekend: 'day-weekend'
                                                    }}
                                                    components={{
                                                        DayContent: (props) => {
                                                            const { date, activeModifiers } = props;
                                                            return (
                                                                <div className="relative">
                                                                    {props.date.getDate()}
                                                                    {activeModifiers.present || activeModifiers.absent || activeModifiers.leave ? (
                                                                        <div className="day-indicator absolute bottom-0 left-1/2 -translate-x-1/2 h-1.5 w-1.5 rounded-full"></div>
                                                                    ) : null}
                                                                </div>
                                                            );
                                                        }
                                                    }}
                                                />
                                            </div>
                                            <div className="flex justify-center gap-4 text-xs mt-4">
                                                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-green-500"></div>Present</div>
                                                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-red-500"></div>Absent</div>
                                                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-blue-500"></div>On Leave</div>
                                            </div>
                                        </TabsContent>
                                        <TabsContent value="history" className="mt-4">
                                            <ScrollArea className="h-72">
                                                <Table>
                                                    <TableHeader>
                                                        <TableRow>
                                                            <TableHead>Date</TableHead>
                                                            <TableHead>Punch In</TableHead>
                                                            <TableHead>Punch Out</TableHead>
                                                            <TableHead>Duration</TableHead>
                                                        </TableRow>
                                                    </TableHeader>
                                                    <TableBody>
                                                        {selectedStaff.punchHistory.map((p, i) => (
                                                            <TableRow key={i}>
                                                                <TableCell>{p.date}</TableCell>
                                                                <TableCell>{p.in}</TableCell>
                                                                <TableCell>{p.out}</TableCell>
                                                                <TableCell>{p.duration}</TableCell>
                                                            </TableRow>
                                                        ))}
                                                    </TableBody>
                                                </Table>
                                            </ScrollArea>
                                        </TabsContent>
                                        <TabsContent value="leave" className="mt-4">
                                            <ScrollArea className="h-72">
                                                <Table>
                                                    <TableHeader>
                                                        <TableRow>
                                                            <TableHead>Date</TableHead>
                                                            <TableHead>Type</TableHead>
                                                            <TableHead>Status</TableHead>
                                                        </TableRow>
                                                    </TableHeader>
                                                    <TableBody>
                                                        {selectedStaff.leaveHistory.map((l, i) => (
                                                            <TableRow key={i}>
                                                                <TableCell>{l.date}</TableCell>
                                                                <TableCell>{l.type}</TableCell>
                                                                <TableCell className={cn("font-semibold", leaveStatusColors[l.status])}>{l.status}</TableCell>
                                                            </TableRow>
                                                        ))}
                                                        {selectedStaff.leaveHistory.length === 0 && (
                                                            <TableRow>
                                                                <TableCell colSpan={3} className="text-center text-muted-foreground">No leave history found.</TableCell>
                                                            </TableRow>
                                                        )}
                                                    </TableBody>
                                                </Table>
                                            </ScrollArea>
                                        </TabsContent>
                                        <TabsContent value="requests" className="mt-4">
                                        <ScrollArea className="h-72">
                                            <div className="space-y-4 pr-2">
                                                {pendingRequests.length > 0 ? (
                                                pendingRequests.map(request => (
                                                    <div key={request.id} className="p-4 border rounded-lg bg-background">
                                                    <div className="flex justify-between items-start">
                                                        <div>
                                                        <p className="font-semibold">{request.type} Leave</p>
                                                        <p className="text-sm text-muted-foreground">Date: {request.date}</p>
                                                        </div>
                                                        <Badge variant="outline" className={cn(leaveStatusColors[request.status])}>{request.status}</Badge>
                                                    </div>
                                                    <Separator className="my-2" />
                                                    <p className="text-sm text-muted-foreground italic mb-3">"{request.reason}"</p>
                                                    <div className="flex justify-end gap-2">
                                                        <Button size="sm" variant="destructive" onClick={() => handleLeaveAction(selectedStaff.id, request.id, 'Rejected')}>
                                                        <X className="mr-2 h-4 w-4" />
                                                        Reject
                                                        </Button>
                                                        <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleLeaveAction(selectedStaff.id, request.id, 'Approved')}>
                                                        <Check className="mr-2 h-4 w-4" />
                                                        Approve
                                                        </Button>
                                                    </div>
                                                    </div>
                                                ))
                                                ) : (
                                                <div className="text-center py-10 text-muted-foreground">
                                                    <p>No pending leave requests.</p>
                                                </div>
                                                )}
                                            </div>
                                        </ScrollArea>
                                        </TabsContent>
                                    </Tabs>
                            </DialogContent>
                            )}
                        </Dialog>
                    </div>
                </div>

                 <div className="flex items-center justify-between gap-4 mt-2">
                     <div className="flex items-center gap-4">
                        <Badge variant="secondary">{staff.department}</Badge>
                        <div className='flex items-center gap-2'>
                            <div
                            className={cn(
                                'w-3 h-3 rounded-full',
                                statusColors[staff.status as keyof typeof statusColors]
                            )}
                            />
                            <span className="text-sm font-medium capitalize">
                            {staff.status.replace('-', ' ')}
                            </span>
                        </div>
                    </div>
                    {staff.attendanceConfirmed && (
                         <div className="flex items-center gap-1 text-xs text-green-400">
                           <CheckCircle className="w-3 h-3" />
                            <span>Confirmed</span>
                        </div>
                    )}
                </div>

              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </ScrollArea>
    </DashboardCard>
  );
}
