

'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Sparkles, User, Calendar, FileText, AlertTriangle, ArrowRight, HeartPulse, FlaskConical, Check, X } from 'lucide-react';
import { getDoctorsDailyBriefing } from '@/lib/actions';
import type { DoctorsDailyBriefingOutput } from '@/ai/schemas/doctors-daily-briefing';
import { priorityPatients, todaysSchedule as initialTodaysSchedule, patientHistoryData, type PatientHistory, labReportsData, type LabReport } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogClose, DialogFooter } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';


type DialogView = 'details' | 'scheduling' | 'labs';
const urgentLabs = [
    { id: 'lab1', name: 'Cardiac Enzyme Panel' },
    { id: 'lab2', name: 'Complete Blood Count (CBC)' },
    { id: 'lab3', name: 'D-dimer' },
    { id: 'lab4', name: 'Basic Metabolic Panel (BMP)' },
];

const initialPendingReports = [
    { id: 'REP-001', patient: 'Rajesh Kumar', test: 'Lipid Profile', reportId: 'LAB-002' },
    { id: 'REP-002', patient: 'Sanjay Kumar', test: 'Post-Op Blood Work', reportId: 'LAB-001' },
    { id: 'REP-003', patient: 'Anjali Verma', test: 'Lipid Panel', reportId: 'LAB-002' },
]

export default function DoctorsDailyBriefing() {
    const [briefing, setBriefing] = useState<DoctorsDailyBriefingOutput | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { toast } = useToast();
    const [todaysSchedule, setTodaysSchedule] = useState(initialTodaysSchedule);

    // State for interactive dialogs
    const [dialogOpen, setDialogOpen] = useState(false);
    const [chartDialogOpen, setChartDialogOpen] = useState(false);
    const [currentView, setCurrentView] = useState<DialogView>('details');
    const [selectedPatient, setSelectedPatient] = useState<(typeof priorityPatients[0]) | null>(null);
    const [selectedChartPatient, setSelectedChartPatient] = useState<PatientHistory | null>(null);
    const [selectedFollowUp, setSelectedFollowUp] = useState('tomorrow');
    const [selectedLabs, setSelectedLabs] = useState<string[]>([]);
    
    // State for Admin Task
    const [pendingReports, setPendingReports] = useState(initialPendingReports);
    const [selectedReport, setSelectedReport] = useState<(typeof initialPendingReports[0] & { reportData?: LabReport }) | null>(null);
    const [reportRemarks, setReportRemarks] = useState('');
    const [isReportViewerOpen, setIsReportViewerOpen] = useState(false);

    useEffect(() => {
        async function fetchBriefing() {
            setIsLoading(true);
            setError(null);
            try {
                const atRiskPatients = priorityPatients
                    .map(p => `${p.name} (${p.condition}, Risk: ${p.risk})`)
                    .join('; ');

                const todaysAppointments = todaysSchedule
                    .map(apt => `${apt.patient} for ${apt.reason}`)
                    .join('; ');

                const result = await getDoctorsDailyBriefing({
                    atRiskPatients: atRiskPatients || "No critical patients flagged.",
                    todaysAppointments: todaysAppointments,
                });
                setBriefing(result);
            } catch (e) {
                setError('Could not load your daily briefing.');
                console.error(e);
            } finally {
                setIsLoading(false);
            }
        }

        fetchBriefing();
    }, [todaysSchedule]);
    
    const openDialogForPatient = (patient: typeof priorityPatients[0]) => {
        setSelectedPatient(patient);
        setCurrentView('details');
        setDialogOpen(true);
    }
    
    const openChartForPatient = (patientName: string) => {
        const patientDetails = patientHistoryData.find(p => p.name === patientName);
        if (patientDetails) {
            setSelectedChartPatient(patientDetails);
            setChartDialogOpen(true);
        } else {
            toast({
                variant: 'destructive',
                title: 'Patient data not found.'
            });
        }
    }

    const handleConfirmFollowUp = () => {
        if (!selectedPatient) return;
        
        const newAppointment = {
            id: `APT-D-${Math.floor(Math.random() * 100)}`,
            time: '3:00 PM', // Placeholder
            duration: '15m',
            patient: selectedPatient.name,
            reason: `Follow-up (${selectedFollowUp})`,
            status: 'upcoming' as const,
            notes: `Scheduled from priority briefing.`
        };

        setTodaysSchedule(prev => [...prev, newAppointment]);

        toast({
            title: `✅ Follow-up Scheduled`,
            description: `A follow-up for ${selectedPatient.name} has been added to your schedule.`,
        });
        setDialogOpen(false);
    };

    const handleConfirmLabs = () => {
        if (!selectedPatient || selectedLabs.length === 0) return;
        toast({
            title: `✅ Labs Ordered`,
            description: `${selectedLabs.length} urgent lab(s) ordered for ${selectedPatient.name}.`,
        });
        setDialogOpen(false);
        setSelectedLabs([]);
    };
    
    const handleViewReport = (report: typeof initialPendingReports[0]) => {
      const reportDataDetails = labReportsData.find(lr => lr.id === report.reportId);
      setSelectedReport({ ...report, reportData: reportDataDetails });
      setReportRemarks('');
      setIsReportViewerOpen(true);
    };

    const handleSignReport = (reportId: string) => {
        const report = pendingReports.find(r => r.id === reportId);
        setPendingReports(prev => prev.filter(r => r.id !== reportId));
        setIsReportViewerOpen(false);
        toast({
            title: `✅ Report Signed`,
            description: `Lab report for ${report?.patient} has been signed${reportRemarks ? ' with remarks' : ''}.`,
        });
    };

    const handleSignAllReports = () => {
        setPendingReports([]);
        toast({
            title: `✅ All Reports Signed`,
            description: `All pending lab reports have been signed.`,
        });
    };

    const getPatientData = (name: string) => priorityPatients.find(p => p.name === name);
    const getAppointmentData = (name: string) => todaysSchedule.find(a => a.patient === name);

    return (
        <div className="relative p-6 rounded-lg bg-gradient-to-br from-primary/20 via-background to-background border border-primary/30">
            <h3 className="font-headline text-xl font-semibold mb-4 flex items-center gap-2">
               <Sparkles className="w-5 h-5 text-accent" />
               Good Morning, Dr. Sharma! Here's your daily briefing:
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
                            <h4 className="font-semibold flex items-center gap-2 text-red-400"><AlertTriangle className="w-5 h-5" /> Priority Patients</h4>
                             <div className="space-y-2">
                                {briefing.priorityPatients.length > 0 ? briefing.priorityPatients.map(p => {
                                    const patientData = getPatientData(p.name);
                                    if (!patientData) return null;
                                    return (
                                     <button key={p.name} onClick={() => openDialogForPatient(patientData)} className="w-full text-left p-3 bg-secondary/50 rounded-md hover:bg-secondary/80 transition-colors">
                                        <p className="font-bold">{p.name}</p>
                                        <p className="text-xs text-muted-foreground">{p.reason}</p>
                                    </button>
                                )}) : <p className="text-sm text-muted-foreground p-3 bg-secondary/50 rounded-md">No priority patients today.</p>}
                            </div>
                        </div>
                        <div className="space-y-3">
                            <h4 className="font-semibold flex items-center gap-2 text-blue-400"><Calendar className="w-5 h-5" /> Key Appointments</h4>
                             <div className="space-y-2">
                                {briefing.keyAppointments.length > 0 ? briefing.keyAppointments.map(a => (
                                    <Dialog key={a.name}>
                                        <DialogTrigger asChild>
                                            <button className="w-full text-left p-3 bg-secondary/50 rounded-md hover:bg-secondary/80 transition-colors">
                                                <p className="font-bold">{a.name}</p>
                                                <p className="text-xs text-muted-foreground">{a.reason}</p>
                                            </button>
                                        </DialogTrigger>
                                        <DialogContent>
                                            <DialogHeader>
                                                <DialogTitle>Appointment: {a.name}</DialogTitle>
                                                <DialogDescription>{getAppointmentData(a.name)?.time} • {getAppointmentData(a.name)?.duration}</DialogDescription>
                                            </DialogHeader>
                                            <Separator />
                                            <div className="space-y-2">
                                                <p className="font-semibold">Reason for Appointment</p>
                                                <p className="text-sm text-muted-foreground">{a.reason}</p>
                                                {getAppointmentData(a.name)?.notes && (
                                                    <Badge variant="outline">{getAppointmentData(a.name)?.notes}</Badge>
                                                )}
                                            </div>
                                            <div className="flex gap-2 pt-4">
                                                <Button onClick={() => openChartForPatient(a.name)}><FileText className="mr-2 h-4 w-4" /> View Patient Chart</Button>
                                            </div>
                                        </DialogContent>
                                    </Dialog>
                                )) : <p className="text-sm text-muted-foreground p-3 bg-secondary/50 rounded-md">No key appointments.</p>}
                            </div>
                        </div>
                        <div className="space-y-3">
                           <h4 className="font-semibold flex items-center gap-2 text-purple-400"><FileText className="w-5 h-5" /> Admin Task</h4>
                           <Dialog>
                                <DialogTrigger asChild>
                                    <button disabled={pendingReports.length === 0} className="w-full text-left p-3 bg-secondary/50 rounded-md hover:bg-secondary/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                        <p>{briefing.administrativeTask}</p>
                                        {pendingReports.length > 0 && <Badge className="mt-2">{pendingReports.length} pending</Badge>}
                                    </button>
                                </DialogTrigger>
                                <DialogContent className="max-w-2xl">
                                     <DialogHeader>
                                        <DialogTitle>Sign Pending Lab Reports</DialogTitle>
                                        <DialogDescription>Review and sign off on urgent lab reports.</DialogDescription>
                                    </DialogHeader>
                                    <ScrollArea className="h-80">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>Patient</TableHead>
                                                    <TableHead>Test</TableHead>
                                                    <TableHead className="text-right">Action</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                <AnimatePresence>
                                                {pendingReports.map(report => (
                                                    <motion.tr key={report.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -20, transition: { duration: 0.2 } }}>
                                                        <TableCell>{report.patient}</TableCell>
                                                        <TableCell>{report.test}</TableCell>
                                                        <TableCell className="text-right">
                                                            <Button size="sm" variant="ghost" onClick={() => handleViewReport(report)}>View Report</Button>
                                                        </TableCell>
                                                    </motion.tr>
                                                ))}
                                                </AnimatePresence>
                                            </TableBody>
                                        </Table>
                                         {pendingReports.length === 0 && <p className="text-center text-muted-foreground py-4">All reports signed.</p>}
                                    </ScrollArea>
                                    <DialogFooter>
                                        <DialogClose asChild>
                                            <Button className="w-full mt-4" disabled={pendingReports.length === 0} onClick={handleSignAllReports}>
                                                <Check className="mr-2 h-4 w-4" /> Sign All
                                            </Button>
                                        </DialogClose>
                                    </DialogFooter>
                                </DialogContent>
                           </Dialog>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                 <DialogContent>
                    <AnimatePresence mode="wait">
                    {currentView === 'details' && selectedPatient && (
                         <motion.div key="details" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                            <DialogHeader>
                                <DialogTitle>Priority Patient: {selectedPatient.name}</DialogTitle>
                                <DialogDescription>{selectedPatient.age} years old • {selectedPatient.condition}</DialogDescription>
                            </DialogHeader>
                             <Separator className="my-4" />
                            <div className="space-y-2">
                                <p className="font-semibold">Reason for Priority</p>
                                <p className="text-sm text-muted-foreground">{briefing?.priorityPatients.find(p=>p.name === selectedPatient.name)?.reason}</p>
                            </div>
                            <div className="flex gap-2 pt-4">
                                <Button onClick={() => setCurrentView('scheduling')}><Calendar className="mr-2 h-4 w-4" /> Schedule Follow-up</Button>
                                <Button variant="outline" onClick={() => setCurrentView('labs')}><FlaskConical className="mr-2 h-4 w-4" /> Order Urgent Labs</Button>
                            </div>
                        </motion.div>
                    )}
                     {currentView === 'scheduling' && selectedPatient && (
                        <motion.div key="scheduling" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                           <DialogHeader>
                                <DialogTitle>Schedule Follow-up for {selectedPatient.name}</DialogTitle>
                                <DialogDescription>Select a time for the follow-up consultation.</DialogDescription>
                            </DialogHeader>
                            <div className="py-4">
                               <RadioGroup defaultValue="tomorrow" onValueChange={setSelectedFollowUp}>
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="tomorrow" id="r1" />
                                        <Label htmlFor="r1">Tomorrow</Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="in 3 days" id="r2" />
                                        <Label htmlFor="r2">In 3 days</Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="in 1 week" id="r3" />
                                        <Label htmlFor="r3">In 1 week</Label>
                                    </div>
                                </RadioGroup>
                            </div>
                            <DialogFooter>
                                <Button variant="ghost" onClick={() => setCurrentView('details')}>Back</Button>
                                <Button onClick={handleConfirmFollowUp}><Calendar className="mr-2 h-4 w-4" /> Confirm Follow-up</Button>
                            </DialogFooter>
                        </motion.div>
                    )}
                     {currentView === 'labs' && selectedPatient && (
                        <motion.div key="labs" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                           <DialogHeader>
                                <DialogTitle>Order Urgent Labs for {selectedPatient.name}</DialogTitle>
                                <DialogDescription>Select the necessary lab tests.</DialogDescription>
                            </DialogHeader>
                            <div className="py-4 space-y-2">
                                {urgentLabs.map(lab => (
                                    <div className="flex items-center space-x-2" key={lab.id}>
                                        <Checkbox id={lab.id} onCheckedChange={(checked) => {
                                            setSelectedLabs(prev => checked ? [...prev, lab.name] : prev.filter(l => l !== lab.name))
                                        }} />
                                        <label htmlFor={lab.id} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                            {lab.name}
                                        </label>
                                    </div>
                                ))}
                            </div>
                            <DialogFooter>
                                <Button variant="ghost" onClick={() => setCurrentView('details')}>Back</Button>
                                <Button onClick={handleConfirmLabs} disabled={selectedLabs.length === 0}><FlaskConical className="mr-2 h-4 w-4" /> Order Selected Labs</Button>
                            </DialogFooter>
                        </motion.div>
                    )}
                    </AnimatePresence>
                 </DialogContent>
            </Dialog>
            
             <Dialog open={chartDialogOpen} onOpenChange={setChartDialogOpen}>
                <DialogContent className="max-w-2xl">
                    {selectedChartPatient && (
                        <>
                        <DialogHeader>
                            <DialogTitle>Patient Chart: {selectedChartPatient.name}</DialogTitle>
                            <DialogDescription>
                                {selectedChartPatient.age}y {selectedChartPatient.gender} • {selectedChartPatient.bloodType} • ID: {selectedChartPatient.id}
                            </DialogDescription>
                        </DialogHeader>
                        <Separator />
                        <ScrollArea className="h-[60vh]">
                            <div className="space-y-4 pr-3">
                                <div>
                                    <h4 className="font-semibold mb-2">Vitals & Conditions</h4>
                                    <div className="flex flex-wrap gap-2">
                                        <Badge variant="outline">Allergies: {selectedChartPatient.allergies.join(', ') || 'None'}</Badge>
                                        {selectedChartPatient.conditions.map(c => <Badge key={c} variant="secondary">{c}</Badge>)}
                                    </div>
                                </div>
                                <div>
                                    <h4 className="font-semibold mb-2">Recent Consultation History</h4>
                                    <div className="space-y-3">
                                        {selectedChartPatient.consultations.map((item, index) => (
                                            <div key={index} className="text-sm p-3 rounded-md bg-secondary/40">
                                                <div className="flex justify-between items-center mb-1">
                                                    <p className="font-semibold">{item.date}</p>
                                                    <p className="text-xs text-muted-foreground">{item.doctor}</p>
                                                </div>
                                                <p className="text-muted-foreground">{item.notes}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </ScrollArea>
                        </>
                    )}
                </DialogContent>
            </Dialog>

            {/* Dialog for viewing and signing a single report */}
            <Dialog open={isReportViewerOpen} onOpenChange={setIsReportViewerOpen}>
              <DialogContent className="max-w-2xl">
                {selectedReport && selectedReport.reportData && (
                  <>
                  <DialogHeader>
                    <DialogTitle>Lab Report: {selectedReport.reportData.testName}</DialogTitle>
                    <DialogDescription>Patient: {selectedReport.patient} • Date: {selectedReport.reportData.date}</DialogDescription>
                  </DialogHeader>
                  <ScrollArea className="h-80">
                      <div className="space-y-4 pr-4">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Component</TableHead>
                              <TableHead>Result</TableHead>
                              <TableHead>Range</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {selectedReport.reportData.results.map(res => (
                              <TableRow key={res.component}>
                                <TableCell>{res.component}</TableCell>
                                <TableCell className={cn(parseFloat(res.value) > parseFloat(res.range.split('-')[1]) || parseFloat(res.value) < parseFloat(res.range.split('-')[0]) ? 'text-red-400 font-bold' : '')}>
                                  {res.value} {res.unit}
                                </TableCell>
                                <TableCell>{res.range} {res.unit}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                        <div className="pt-2">
                          <Label htmlFor="remarks">Remarks (Optional)</Label>
                          <Textarea id="remarks" placeholder="Add any comments here..." className="mt-1" value={reportRemarks} onChange={(e) => setReportRemarks(e.target.value)} />
                        </div>
                      </div>
                  </ScrollArea>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsReportViewerOpen(false)}>Cancel</Button>
                    <Button onClick={() => handleSignReport(selectedReport.id)}>
                      <Check className="mr-2 h-4 w-4" /> Sign Report
                    </Button>
                  </DialogFooter>
                  </>
                )}
              </DialogContent>
            </Dialog>
        </div>
    );
}

    

    

