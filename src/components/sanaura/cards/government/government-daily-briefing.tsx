
'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Sparkles, FileText, AlertTriangle, ShieldCheck, Check, Info, FileSearch } from 'lucide-react';
import { getGovernmentDailyBriefing } from '@/lib/actions';
import type { GovernmentDailyBriefingOutput } from '@/ai/schemas/government-daily-briefing';
import { claims } from '@/lib/data';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';

type GovernmentDailyBriefingProps = {
    setActiveTab: (tabId: string) => void;
};

export default function GovernmentDailyBriefing({ setActiveTab }: GovernmentDailyBriefingProps) {
    const [briefing, setBriefing] = useState<GovernmentDailyBriefingOutput | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { toast } = useToast();
    const [selectedClaimId, setSelectedClaimId] = useState<string | null>(null);

    useEffect(() => {
        async function fetchBriefing() {
            setIsLoading(true);
            setError(null);
            try {
                const result = await getGovernmentDailyBriefing();
                setBriefing(result);
            } catch (e) {
                setError('Could not load your daily briefing.');
                console.error(e);
            } finally {
                setIsLoading(false);
            }
        }

        fetchBriefing();
    }, []);

    const handleTaskClick = (action: 'NavigateToClaims' | 'NavigateToPolicy') => {
        if (action === 'NavigateToClaims') {
            setActiveTab('claims');
        } else if (action === 'NavigateToPolicy') {
            setActiveTab('policy');
        }
    };
    
    const selectedClaimDetails = useMemo(() => {
        if (!selectedClaimId) return null;
        return claims.find(c => c.id === selectedClaimId);
    }, [selectedClaimId]);

    const handleFlagForAudit = () => {
        if (!selectedClaimId) return;
        toast({
            title: '✅ Claim Flagged',
            description: `Claim ${selectedClaimId} has been flagged for a full audit.`,
        });
        setSelectedClaimId(null);
        // Also remove the alert from the briefing
        setBriefing(prev => {
            if (!prev) return null;
            return {
                ...prev,
                fraudAlerts: prev.fraudAlerts.filter(a => a.claimId !== selectedClaimId),
            }
        });
    }

    return (
        <div className="relative p-6 rounded-lg bg-gradient-to-br from-primary/20 via-background to-background border border-primary/30">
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
                    >
                        <h3 className="font-headline text-xl font-semibold mb-4 flex items-center gap-2">
                           <Sparkles className="w-5 h-5 text-accent" />
                           {briefing.greeting}
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="space-y-3">
                                <h4 className="font-semibold flex items-center gap-2 text-red-400"><AlertTriangle className="w-5 h-5" /> Fraud & Risk Alerts</h4>
                                <div className="space-y-2">
                                    {briefing.fraudAlerts.length > 0 ? briefing.fraudAlerts.map((alert, index) => (
                                        <Dialog key={index} onOpenChange={(open) => !open && setSelectedClaimId(null)}>
                                            <DialogTrigger asChild>
                                                <button onClick={() => setSelectedClaimId(alert.claimId || null)} className="w-full text-left p-3 bg-secondary/50 rounded-md hover:bg-secondary/80 transition-colors">
                                                    <p className="font-bold">{alert.text}</p>
                                                </button>
                                            </DialogTrigger>
                                            <DialogContent>
                                                <DialogHeader>
                                                    <DialogTitle>High-Risk Claim: {selectedClaimDetails?.id}</DialogTitle>
                                                    <DialogDescription>
                                                        AI has flagged this claim with a low trust score. Review details before taking action.
                                                    </DialogDescription>
                                                </DialogHeader>
                                                <Separator />
                                                <div className="space-y-3">
                                                    <div className="flex items-start gap-3 p-3 rounded-md bg-destructive/10">
                                                        <Info className="w-5 h-5 text-destructive mt-1"/>
                                                        <div>
                                                            <h4 className="font-semibold text-destructive">AI Reasoning</h4>
                                                            <p className="text-sm text-muted-foreground">{selectedClaimDetails?.aiReason}</p>
                                                        </div>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                                        <div><span className="font-semibold">Hospital:</span> {selectedClaimDetails?.hospital}</div>
                                                        <div><span className="font-semibold">Amount:</span> ₹{selectedClaimDetails?.amount.toLocaleString()}</div>
                                                        <div><span className="font-semibold">Procedure:</span> {selectedClaimDetails?.procedure}</div>
                                                        <div><span className="font-semibold">Diagnosis:</span> {selectedClaimDetails?.diagnosis}</div>
                                                    </div>
                                                </div>
                                                <DialogFooter>
                                                    <DialogClose asChild><Button variant="secondary">Close</Button></DialogClose>
                                                    <Button variant="destructive" onClick={handleFlagForAudit}>
                                                        <FileSearch className="mr-2 h-4 w-4"/> Flag for Full Audit
                                                    </Button>
                                                </DialogFooter>
                                            </DialogContent>
                                        </Dialog>
                                    )) : <p className="text-sm text-muted-foreground p-3 bg-secondary/50 rounded-md">No high-risk claims detected.</p>}
                                </div>
                            </div>
                            <div className="space-y-3">
                                <h4 className="font-semibold flex items-center gap-2 text-blue-400"><ShieldCheck className="w-5 h-5" /> Policy & Compliance</h4>
                                <div className="space-y-2">
                                    {briefing.policyHighlights.length > 0 ? briefing.policyHighlights.map((event, index) => (
                                        <button key={index} onClick={() => setActiveTab('policy')} className="w-full text-left p-3 bg-secondary/50 rounded-md hover:bg-secondary/80 transition-colors">
                                            <p className="font-bold">{event}</p>
                                        </button>
                                    )) : <p className="text-sm text-muted-foreground p-3 bg-secondary/50 rounded-md">No policy updates.</p>}
                                </div>
                            </div>
                            <div className="space-y-3">
                               <h4 className="font-semibold flex items-center gap-2 text-purple-400"><FileText className="w-5 h-5" /> Priority Action</h4>
                               <button onClick={() => handleTaskClick(briefing.priorityTask.action)} className="w-full text-left p-3 bg-secondary/50 rounded-md hover:bg-secondary/80 transition-colors">
                                    <p className="font-bold">{briefing.priorityTask.text}</p>
                                    {briefing.priorityTask.badge && <Badge className="mt-2">{briefing.priorityTask.badge}</Badge>}
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
