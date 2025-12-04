'use client';
import { useState, useMemo } from 'react';
import { Gavel, ShieldCheck, Filter, Search, ChevronDown, FileWarning, Briefcase, Stethoscope, Leaf, Syringe, Trash2, UserCheck, BookCopy, FileClock, Printer, DollarSign, Slash, Bot, Send, Calendar, File, CheckSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { DashboardCard } from '@/components/sanaura/dashboard-card';
import { hospitalRankings, type Hospital, penaltyHistory, complianceNotices as initialNotices, auditCases as initialAudits, type ComplianceNotice, type AuditCase } from '@/lib/data';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';


const complianceCategories = [
    { id: 'hygiene', label: 'Hygiene', icon: <Leaf className="w-4 h-4" /> },
    { id: 'staffing', label: 'Staffing', icon: <UserCheck className="w-4 h-4" /> },
    { id: 'documentation', label: 'Documentation', icon: <BookCopy className="w-4 h-4" /> },
    { id: 'stock', label: 'Medicine Stock', icon: <Syringe className="w-4 h-4" /> },
    { id: 'waste', label: 'Biomedical Waste', icon: <Trash2 className="w-4 h-4" /> },
    { id: 'reporting', label: 'Reporting', icon: <FileClock className="w-4 h-4" /> },
];

const noticeReasons = [
    'Billing for services not rendered',
    'Incorrect patient data submitted',
    'Upcoding of procedures',
    'Delayed claim submission',
    'Hygiene standards not met',
    'Staffing ratio below minimum',
    'Biomedical waste disposal violation'
];


export default function CompliancePanel() {
    const [searchTerm, setSearchTerm] = useState('');
    const [filter, setFilter] = useState('All');
    const [selectedHospitalId, setSelectedHospitalId] = useState<number | null>(hospitalRankings[0].id);
    const { toast } = useToast();

    // State for new workflows
    const [isNoticeDialogOpen, setIsNoticeDialogOpen] = useState(false);
    const [isAuditDialogOpen, setIsAuditDialogOpen] = useState(false);
    const [noticeReason, setNoticeReason] = useState('');
    const [noticeDescription, setNoticeDescription] = useState('');
    const [noticeSeverity, setNoticeSeverity] = useState('Low');
    const [auditType, setAuditType] = useState('');
    
    // Data stores
    const [notices, setNotices] = useState<ComplianceNotice[]>(initialNotices);
    const [audits, setAudits] = useState<AuditCase[]>(initialAudits);
    const [hospitals, setHospitals] = useState<Hospital[]>(hospitalRankings);

    const filteredHospitals = useMemo(() =>
        hospitals.filter(h =>
            (filter === 'All' || h.compliance.status === filter) &&
            (h.name.toLowerCase().includes(searchTerm.toLowerCase()) || h.location.toLowerCase().includes(searchTerm.toLowerCase()))
        ), [searchTerm, filter, hospitals]
    );
    
    const selectedHospital = useMemo(() => hospitals.find(h => h.id === selectedHospitalId), [selectedHospitalId, hospitals]);

    const getStatusInfo = (status: string) => {
        switch (status) {
            case 'Compliant': return { color: 'bg-green-500', label: 'Compliant' };
            case 'Warning': return { color: 'bg-amber-500', label: 'Warning' };
            case 'Critical': return { color: 'bg-red-500', label: 'Critical' };
            default: return { color: 'bg-slate-500', label: 'Unknown' };
        }
    };
    
    const handleAction = (action: string, details?: string) => {
        if (!selectedHospital) return;

        const description = details 
            ? `A "${action}" action (${details}) has been logged for ${selectedHospital.name}.`
            : `A "${action}" action has been logged for ${selectedHospital.name}.`;

        if (action === 'Send Warning Notice') {
            setHospitals(prev => prev.map(h => h.id === selectedHospitalId ? {...h, compliance: {...h.compliance, status: 'Warning'}} : h));
        } else if (action === 'Suspend License') {
            setHospitals(prev => prev.map(h => h.id === selectedHospitalId ? {...h, compliance: {...h.compliance, status: 'Critical'}} : h));
        }

        toast({
            title: `Action Initiated: ${action}`,
            description,
        });

        if (action === 'Impose Fine') {
            const newPenalty = {
                id: `PEN-${Math.floor(Math.random() * 900) + 100}`,
                hospitalId: selectedHospital.id,
                date: new Date().toISOString().split('T')[0],
                reason: 'Compliance Violation (Manual)',
                action: 'Fine',
                amount: 50000, // Example fine amount
            };
            penaltyHistory.unshift(newPenalty); // Note: direct mutation for simulation
        }
    };

    const handleGenerateNoticeDescription = () => {
        if (!noticeReason) return;
        const aiDescription = `AI Analysis: A violation of the "${noticeReason}" policy has been detected. The hospital must provide a detailed explanation and upload corrective action reports within the stipulated deadline. Failure to comply will result in automatic escalation and potential penalties as per the policy guidelines.`;
        setNoticeDescription(aiDescription);
    };

    const handleSendNotice = () => {
        if (!selectedHospital || !noticeReason || !noticeDescription) {
            toast({ variant: 'destructive', title: 'Incomplete Details', description: 'Please fill out all fields.'});
            return;
        }

        const newNotice: ComplianceNotice = {
            id: `NOTICE-${Date.now().toString().slice(-5)}`,
            hospitalId: selectedHospital.id,
            hospitalName: selectedHospital.name,
            reason: noticeReason,
            description: noticeDescription,
            status: 'Pending Hospital Response',
            dateIssued: new Date().toISOString().split('T')[0],
            deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            severity: noticeSeverity as 'Low' | 'Medium' | 'High',
        };

        setNotices(prev => [newNotice, ...prev]);
        setIsNoticeDialogOpen(false);
        setNoticeReason('');
        setNoticeDescription('');
        toast({ title: '✅ Notice Sent', description: `A compliance notice has been sent to ${selectedHospital.name}.` });
    };

    const handleTriggerAudit = () => {
        if (!selectedHospital || !auditType) {
            toast({ variant: 'destructive', title: 'Incomplete Details', description: 'Please select an audit type.'});
            return;
        }

        const newAudit: AuditCase = {
            id: `AUDIT-${Date.now().toString().slice(-5)}`,
            hospitalId: selectedHospital.id,
            hospitalName: selectedHospital.name,
            type: auditType,
            status: 'AI Preliminary Checks',
            dateInitiated: new Date().toISOString().split('T')[0],
            preliminaryFindings: 'AI is currently analyzing records for anomalies...',
        };
        
        setAudits(prev => [newAudit, ...prev]);
        setIsAuditDialogOpen(false);
        setAuditType('');
        toast({ title: '✅ Audit Triggered', description: `A ${auditType} has been initiated for ${selectedHospital.name}.` });
    };
    
     const getCaseStatusBadge = (status: string) => {
        if (status.includes('Pending') || status.includes('Checks')) return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
        if (status.includes('Resolved') || status.includes('Complete')) return 'bg-green-500/20 text-green-400 border-green-500/30';
        return 'bg-secondary';
    };


    return (
        <DashboardCard>
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-headline font-semibold flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-primary" />
                    Hospital Compliance Control Panel
                </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[70vh]">
                {/* Hospital List */}
                <div className="md:col-span-1 flex flex-col border-r pr-4">
                    <div className="flex gap-2 mb-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input placeholder="Search hospitals..." className="pl-9" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                        </div>
                        <div className="flex gap-1 p-1 bg-secondary rounded-md">
                            {['All', 'Compliant', 'Warning', 'Critical'].map(f => (
                                <Button key={f} variant={filter === f ? 'soft' : 'ghost'} size="sm" onClick={() => setFilter(f)} className="h-8 text-xs">{f}</Button>
                            ))}
                        </div>
                    </div>
                    <ScrollArea className="flex-1">
                        <div className="space-y-2">
                            {filteredHospitals.map(h => (
                                <button key={h.id} onClick={() => setSelectedHospitalId(h.id)} className={cn('w-full text-left p-3 rounded-lg flex items-center gap-3 transition-colors', selectedHospitalId === h.id ? 'bg-primary/10' : 'hover:bg-secondary/50')}>
                                    <div className={cn('w-2 h-2 rounded-full shrink-0', getStatusInfo(h.compliance.status).color)}></div>
                                    <div>
                                        <p className="font-semibold">{h.name}</p>
                                        <p className="text-xs text-muted-foreground">{h.location}</p>
                                    </div>
                                    <div className="ml-auto text-right">
                                        <p className="font-bold text-lg">{h.compliance.score}%</p>
                                        <p className="text-xs text-muted-foreground">Score</p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </ScrollArea>
                </div>

                {/* Details Panel */}
                <div className="md:col-span-2">
                     <AnimatePresence mode="wait">
                        {selectedHospital ? (
                            <motion.div key={selectedHospital.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="h-full flex flex-col">
                               <Tabs defaultValue="details" className="h-full flex flex-col">
                                    <div className="flex justify-between items-center mb-4">
                                        <TabsList>
                                            <TabsTrigger value="details">Details</TabsTrigger>
                                            <TabsTrigger value="cases">Open Cases ({notices.filter(n=>n.hospitalId === selectedHospital.id).length + audits.filter(a=>a.hospitalId === selectedHospital.id).length})</TabsTrigger>
                                        </TabsList>
                                         <div className="flex gap-2">
                                            <Dialog open={isNoticeDialogOpen} onOpenChange={setIsNoticeDialogOpen}>
                                                <DialogTrigger asChild>
                                                    <Button variant="outline"><FileWarning className="w-4 h-4 mr-2"/>Issue Notice</Button>
                                                </DialogTrigger>
                                                <DialogContent className="max-w-2xl">
                                                    <DialogHeader><DialogTitle>Issue Compliance Notice to {selectedHospital.name}</DialogTitle></DialogHeader>
                                                    <div className="space-y-4 py-4">
                                                        <div className="grid grid-cols-2 gap-4">
                                                            <div className="space-y-2">
                                                                <label className="text-sm font-medium">Reason for Notice</label>
                                                                <Select onValueChange={setNoticeReason}><SelectTrigger><SelectValue placeholder="Select a reason..."/></SelectTrigger><SelectContent>{noticeReasons.map(r=><SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent></Select>
                                                            </div>
                                                            <div className="space-y-2">
                                                                <label className="text-sm font-medium">Severity</label>
                                                                <Select onValueChange={setNoticeSeverity} defaultValue="Low"><SelectTrigger><SelectValue/></SelectTrigger><SelectContent><SelectItem value="Low">Low</SelectItem><SelectItem value="Medium">Medium</SelectItem><SelectItem value="High">High</SelectItem></SelectContent></Select>
                                                            </div>
                                                        </div>
                                                        <div className="space-y-2">
                                                            <label className="text-sm font-medium">Description & Required Actions</label>
                                                            <Textarea value={noticeDescription} onChange={(e) => setNoticeDescription(e.target.value)} placeholder="AI will generate this, or you can type manually." rows={5} />
                                                        </div>
                                                        <Button variant="ghost" onClick={handleGenerateNoticeDescription}><Bot className="w-4 h-4 mr-2"/>Auto-fill with AI</Button>
                                                    </div>
                                                    <DialogFooter><Button onClick={handleSendNotice}><Send className="w-4 h-4 mr-2"/>Send Notice</Button></DialogFooter>
                                                </DialogContent>
                                            </Dialog>
                                            <Dialog open={isAuditDialogOpen} onOpenChange={setIsAuditDialogOpen}>
                                                <DialogTrigger asChild>
                                                     <Button variant="destructive"><Gavel className="w-4 h-4 mr-2"/>Trigger Audit</Button>
                                                </DialogTrigger>
                                                <DialogContent>
                                                     <DialogHeader><DialogTitle>Trigger Audit for {selectedHospital.name}</DialogTitle></DialogHeader>
                                                     <div className="space-y-4 py-4">
                                                        <label className="text-sm font-medium">Select Audit Type</label>
                                                        <Select onValueChange={setAuditType}><SelectTrigger><SelectValue placeholder="Select an audit type..."/></SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="Hygiene Audit">Hygiene Audit</SelectItem>
                                                            <SelectItem value="Staffing Audit">Staffing Audit</SelectItem>
                                                            <SelectItem value="Documentation Audit">Documentation Audit</SelectItem>
                                                            <SelectItem value="Full Compliance Audit">Full Compliance Audit</SelectItem>
                                                        </SelectContent></Select>
                                                        <Textarea placeholder="Optional: Specify reason for audit..." rows={3}/>
                                                     </div>
                                                     <DialogFooter><Button variant="destructive" onClick={handleTriggerAudit}><Gavel className="w-4 h-4 mr-2"/>Confirm & Initiate Audit</Button></DialogFooter>
                                                </DialogContent>
                                            </Dialog>
                                         </div>
                                    </div>
                                    <Separator />
                                    <TabsContent value="details" className="mt-4 flex-1">
                                        <ScrollArea className="h-full">
                                            <div className="pr-4 space-y-6">
                                                <div className="flex justify-between items-center">
                                                     <div>
                                                        <h4 className="text-xl font-bold">{selectedHospital.name}</h4>
                                                        <p className="text-muted-foreground">Overall Compliance Score: <span className="font-bold text-primary">{selectedHospital.compliance.score}%</span></p>
                                                     </div>
                                                </div>
                                                <div>
                                                    <h5 className="font-semibold mb-2">Compliance Breakdown</h5>
                                                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                                                        {complianceCategories.map(cat => {
                                                            const score = selectedHospital.compliance.metrics[cat.id as keyof typeof selectedHospital.compliance.metrics];
                                                            return (
                                                                <div key={cat.id} className="p-3 bg-secondary/50 rounded-lg">
                                                                    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-2">{cat.icon}{cat.label}</div>
                                                                    <div className="flex items-center gap-2">
                                                                        <Progress value={score} className="h-2" />
                                                                        <span className="font-semibold">{score}%</span>
                                                                    </div>
                                                                </div>
                                                            )
                                                        })}
                                                    </div>
                                                </div>
                                                <div>
                                                    <h5 className="font-semibold mb-2">AI-Flagged Violations & Issues</h5>
                                                    <div className="space-y-3">
                                                        {selectedHospital.compliance.issues.length > 0 ? selectedHospital.compliance.issues.map((issue, index) => (
                                                            <div key={index} className="p-3 bg-background border rounded-lg">
                                                                <div className="flex justify-between items-start">
                                                                    <p className="font-semibold text-amber-400">{issue.description}</p>
                                                                    <p className="text-xs text-muted-foreground whitespace-nowrap">{issue.timestamp}</p>
                                                                </div>
                                                                <p className="text-sm text-muted-foreground mt-1"><strong>AI Analysis:</strong> {issue.aiReasoning}</p>
                                                            </div>
                                                        )) : (
                                                            <div className="text-center text-muted-foreground py-4">No outstanding violations detected.</div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </ScrollArea>
                                    </TabsContent>
                                    <TabsContent value="cases" className="mt-4 flex-1">
                                        <ScrollArea className="h-full">
                                            <div className="pr-4 space-y-6">
                                                <div>
                                                    <h5 className="font-semibold mb-2">Open Compliance Notices</h5>
                                                    <div className="space-y-2">
                                                        {notices.filter(n => n.hospitalId === selectedHospital.id).map(notice => (
                                                            <div key={notice.id} className="p-3 bg-background border rounded-lg text-sm">
                                                                <div className="flex justify-between items-center">
                                                                    <p className="font-semibold">{notice.reason}</p>
                                                                    <Badge variant="outline" className={getCaseStatusBadge(notice.status)}>{notice.status}</Badge>
                                                                </div>
                                                                <p className="text-xs text-muted-foreground">Issued: {notice.dateIssued} | Deadline: {notice.deadline}</p>
                                                            </div>
                                                        ))}
                                                        {notices.filter(n => n.hospitalId === selectedHospital.id).length === 0 && <p className="text-sm text-center py-4 text-muted-foreground">No open notices.</p>}
                                                    </div>
                                                </div>
                                                 <div>
                                                    <h5 className="font-semibold mb-2">Active Audits</h5>
                                                    <div className="space-y-2">
                                                        {audits.filter(a => a.hospitalId === selectedHospital.id).map(audit => (
                                                            <div key={audit.id} className="p-3 bg-background border rounded-lg text-sm">
                                                                <div className="flex justify-between items-center">
                                                                    <p className="font-semibold">{audit.type}</p>
                                                                    <Badge variant="outline" className={getCaseStatusBadge(audit.status)}>{audit.status}</Badge>
                                                                </div>
                                                                <p className="text-xs text-muted-foreground">Initiated: {audit.dateInitiated}</p>
                                                            </div>
                                                        ))}
                                                        {audits.filter(a => a.hospitalId === selectedHospital.id).length === 0 && <p className="text-sm text-center py-4 text-muted-foreground">No active audits.</p>}
                                                    </div>
                                                </div>
                                            </div>
                                        </ScrollArea>
                                    </TabsContent>
                                </Tabs>
                            </motion.div>
                        ) : (
                             <div className="flex items-center justify-center h-full text-muted-foreground">Select a hospital to view details.</div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </DashboardCard>
    );
}
