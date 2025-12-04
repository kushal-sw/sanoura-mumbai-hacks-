'use client';
import { useState, useMemo } from 'react';
import { CalendarDays, Filter, Pencil, Save, Bot, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { DashboardCard } from '@/components/sanaura/dashboard-card';
import { staffSchedule as initialStaffSchedule } from '@/lib/data';
import type { StaffMember } from '@/lib/data';
import { Badge } from '@/components/ui/badge';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { getParsedSchedule } from '@/lib/actions';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';

const departments = ['All', 'Cardiology', 'ICU', 'Pediatrics', 'Emergency'];
const shiftOptions = ['9am-5pm', '1pm-9pm', '7am-7pm', '8pm-8am', '10am-6pm', '24hr', 'OFF'];

export default function StaffScheduler() {
  const [staffSchedule, setStaffSchedule] = useState<StaffMember[]>(initialStaffSchedule);
  const [filter, setFilter] = useState('All');
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null);
  const [tempSchedule, setTempSchedule] = useState<StaffMember['schedule'] | null>(null);
  const { toast } = useToast();

  const [aiRequest, setAiRequest] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  const filteredStaff = useMemo(() => {
    if (filter === 'All') {
      return staffSchedule;
    }
    return staffSchedule.filter((staff) => staff.department === filter);
  }, [filter, staffSchedule]);

  const handleEditClick = (staff: StaffMember) => {
    setSelectedStaff(staff);
    setTempSchedule(staff.schedule);
    setAiRequest(''); // Reset AI fields
    setIsEditDialogOpen(true);
  };

  const handleScheduleChange = (day: string, value: string) => {
    if (tempSchedule) {
      setTempSchedule({ ...tempSchedule, [day]: value });
    }
  };

  const handleAiSchedule = async () => {
    if (!aiRequest) {
      toast({ variant: 'destructive', title: 'Request is empty.' });
      return;
    }
    setIsAiLoading(true);
    toast({ title: '🤖 Staff Scheduling Agent is working...', description: 'Parsing your schedule request.'})
    try {
      const result = await getParsedSchedule({ request: aiRequest });
      setTempSchedule(result);
      toast({ title: 'AI Schedule Parsed', description: 'Agent has generated a schedule. Review and save.' });
    } catch (error) {
      toast({ variant: 'destructive', title: 'AI Error', description: 'Could not parse the schedule request.' });
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleSaveChanges = () => {
    if (selectedStaff && tempSchedule) {
      setStaffSchedule(prev => 
        prev.map(staff => 
          staff.id === selectedStaff.id ? { ...staff, schedule: tempSchedule } : staff
        )
      );
      toast({
        title: "Schedule Updated",
        description: `The schedule for ${selectedStaff.name} has been updated.`,
      });
      setIsEditDialogOpen(false);
      setSelectedStaff(null);
      setTempSchedule(null);
    }
  };

  return (
    <DashboardCard>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-headline font-semibold flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-primary" />
          Weekly Staff Scheduler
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
        <div className="space-y-4 pr-4">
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
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3">
                  <div>
                    <p className="font-semibold">{staff.name}</p>
                    <div className="text-sm text-muted-foreground">{staff.role} <Badge variant="secondary" className="ml-2">{staff.department}</Badge></div>
                  </div>
                  <div className="flex items-center gap-4 mt-2 sm:mt-0">
                    <Button variant="outline" size="sm" onClick={() => handleEditClick(staff)}>
                        <Pencil className="mr-2 h-3 w-3" />
                        Edit Schedule
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-7 gap-1 text-center text-xs">
                  {Object.entries(staff.schedule).map(([day, shift]) => (
                    <div key={day} className="flex flex-col items-center">
                      <span className="font-medium text-muted-foreground">{day}</span>
                      <div className="mt-1 p-1 w-full rounded-sm bg-background/50">
                        {shift === 'OFF' ? (
                          <span className="text-slate-500 font-semibold">{shift}</span>
                        ) : (
                          <span className="text-primary font-semibold">{shift}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </ScrollArea>
       <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Schedule for {selectedStaff?.name}</DialogTitle>
            <DialogDescription>
              Use the Staff Scheduling Agent for quick updates or manually adjust shifts.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 p-4 my-4 border rounded-lg bg-secondary/30">
            <h4 className="font-semibold flex items-center gap-2"><Bot className="w-5 h-5 text-accent"/> Staff Scheduling Agent</h4>
             <div className="grid grid-cols-3 gap-2">
                <Input 
                    placeholder="e.g., 9-5 weekdays, weekends off" 
                    className="col-span-2"
                    value={aiRequest}
                    onChange={(e) => setAiRequest(e.target.value)}
                />
                <Button onClick={handleAiSchedule} disabled={isAiLoading}>
                    {isAiLoading ? <Loader2 className="h-4 w-4 animate-spin"/> : 'Parse'}
                </Button>
            </div>
            <p className="text-xs text-muted-foreground">The parsed schedule will appear in the manual editor below for review before saving.</p>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-4 py-4">
            {tempSchedule && Object.keys(tempSchedule).map(day => (
              <div key={day} className="grid grid-cols-2 items-center gap-4">
                <label className="text-right font-medium">{day}</label>
                <Select
                  value={tempSchedule[day as keyof typeof tempSchedule]}
                  onValueChange={(value) => handleScheduleChange(day, value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select shift" />
                  </SelectTrigger>
                  <SelectContent>
                    {shiftOptions.map(opt => (
                      <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ))}
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="secondary">
                Cancel
              </Button>
            </DialogClose>
            <Button type="button" onClick={handleSaveChanges}>
              <Save className="mr-2 h-4 w-4" />
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardCard>
  );
}