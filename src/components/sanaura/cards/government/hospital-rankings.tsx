
'use client';
import { Trophy, Star, ShieldAlert, IndianRupee, FileText, Download, Eye, Sparkles, User, Leaf, Gavel } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

import { DashboardCard } from '@/components/sanaura/dashboard-card';
import { hospitalRankings, claims, penaltyHistory } from '@/lib/data';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { generateHospitalReportHTML } from '@/lib/reports';
import { useToast } from '@/hooks/use-toast';
import type { Hospital } from '@/lib/data';


export default function HospitalRankings() {
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null);
  const { toast } = useToast();
  const [localPenaltyHistory, setLocalPenaltyHistory] = useState(penaltyHistory);

  useEffect(() => {
    const interval = setInterval(() => {
        setLocalPenaltyHistory([...penaltyHistory]);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleDialogChange = (open: boolean) => {
    if (!open) {
      setSelectedHospital(null);
    }
  };

  const getTrophyColor = (rank: number) => {
    if (rank === 1) return 'text-amber-400';
    if (rank === 2) return 'text-slate-400';
    if (rank === 3) return 'text-amber-600';
    return 'text-muted-foreground';
  };

  const getRiskColor = (score: number) => {
    if (score > 12) return 'text-red-500';
    if (score > 8) return 'text-amber-500';
    return 'text-green-500';
  };
  
  const getRecentHighRiskClaims = (hospitalName: string) => {
    return claims.filter(c => c.hospital.includes(hospitalName.split(',')[0]) && c.trustScore < 50).slice(0, 3);
  }

  const getPenaltyHistory = (hospitalId: number) => {
    return localPenaltyHistory.filter(p => p.hospitalId === hospitalId);
  }

  const handleDownloadReport = () => {
    if (!selectedHospital) return;

    const reportHtml = generateHospitalReportHTML(selectedHospital);
    const printWindow = window.open('', '', 'height=800,width=800');
    if (printWindow) {
      printWindow.document.write(reportHtml);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 250);
    }
    
    toast({
      title: "Report Ready for Printing",
      description: `Report for ${selectedHospital.name} is being generated.`,
    });
  }

  return (
    <DashboardCard>
      <h3 className="text-lg font-headline font-semibold flex items-center gap-2 mb-4">
        <Trophy className="w-5 h-5 text-primary" />
        Hospital Performance & Risk Rankings
      </h3>
      <Dialog open={!!selectedHospital} onOpenChange={handleDialogChange}>
        <TooltipProvider>
          <ScrollArea className="h-[450px] w-full">
            <ul className="space-y-2 pr-4">
              {hospitalRankings.map((hospital, index) => (
                <motion.li
                  key={hospital.id}
                  className="flex items-center gap-4 p-3 rounded-lg hover:bg-secondary/50"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                >
                  <span className={`text-xl font-bold w-6 text-center ${getTrophyColor(hospital.rank)}`}>
                    {hospital.rank}
                  </span>
                  <div className="flex-1">
                    <p className="font-medium truncate">{hospital.name}</p>
                    <p className="text-xs text-muted-foreground">{hospital.location}</p>
                  </div>
                  <div className="flex items-center gap-4">
                     <Tooltip>
                      <TooltipTrigger>
                          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                              <IndianRupee className="w-4 h-4" />
                              <span>{(hospital.avgClaim / 1000).toFixed(0)}k</span>
                          </div>
                      </TooltipTrigger>
                      <TooltipContent>
                          <p>Avg. Claim Amount</p>
                      </TooltipContent>
                    </Tooltip>
                    <Tooltip>
                       <TooltipTrigger>
                          <div className={`flex items-center gap-1.5 text-sm font-bold ${getRiskColor(hospital.riskScore)}`}>
                              <ShieldAlert className="w-4 h-4" />
                              <span>{hospital.riskScore}</span>
                          </div>
                       </TooltipTrigger>
                       <TooltipContent>
                          <p>AI Fraud Risk Score</p>
                      </TooltipContent>
                    </Tooltip>
                     <Tooltip>
                      <TooltipTrigger>
                          <div className="flex items-center gap-1.5 text-sm text-amber-500">
                              <Star className="w-4 h-4 fill-current" />
                              <span>{hospital.rating.toFixed(1)}</span>
                          </div>
                      </TooltipTrigger>
                      <TooltipContent>
                          <p>Overall Rating</p>
                      </TooltipContent>
                     </Tooltip>
                  </div>
                   <DialogTrigger asChild>
                     <Button variant="outline" size="sm" onClick={() => setSelectedHospital(hospital)}>
                        <Eye className="mr-2 h-4 w-4"/> View
                     </Button>
                   </DialogTrigger>
                </motion.li>
              ))}
            </ul>
          </ScrollArea>
        </TooltipProvider>

        {selectedHospital && (
             <DialogContent className="max-w-3xl">
                <DialogHeader>
                <DialogTitle>{selectedHospital.name}</DialogTitle>
                <DialogDescription>{selectedHospital.location}</DialogDescription>
                </DialogHeader>
                <Separator />
                <ScrollArea className="max-h-[70vh]">
                  <div className="pr-4 space-y-6">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                        <div className="p-2 bg-secondary/50 rounded-md">
                            <p className="text-xs text-muted-foreground">Rank</p>
                            <p className={`text-2xl font-bold ${getTrophyColor(selectedHospital.rank)}`}>{selectedHospital.rank}</p>
                        </div>
                         <div className="p-2 bg-secondary/50 rounded-md">
                            <p className="text-xs text-muted-foreground">Rating</p>
                            <p className="text-2xl font-bold text-amber-500">{selectedHospital.rating.toFixed(1)}</p>
                        </div>
                         <div className="p-2 bg-secondary/50 rounded-md">
                            <p className="text-xs text-muted-foreground">Affordability</p>
                            <p className="text-2xl font-bold text-green-400">{selectedHospital.affordability}/10</p>
                        </div>
                         <div className="p-2 bg-secondary/50 rounded-md">
                            <p className="text-xs text-muted-foreground">Risk Score</p>
                            <p className={`text-2xl font-bold ${getRiskColor(selectedHospital.riskScore)}`}>{selectedHospital.riskScore}</p>
                        </div>
                    </div>
                     <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="flex items-center gap-2 p-2 bg-secondary/50 rounded-md"><User className="w-4 h-4 text-primary"/>Staff Ratio: <span className="font-semibold">{selectedHospital.staffRatio}</span></div>
                        <div className="flex items-center gap-2 p-2 bg-secondary/50 rounded-md"><Leaf className="w-4 h-4 text-primary"/>Cleanliness: <span className="font-semibold">{selectedHospital.cleanliness}/10</span></div>
                    </div>
                    <div>
                        <h4 className="font-semibold mb-2 flex items-center gap-2"><FileText className="w-4 h-4"/> Recent High-Risk Claims</h4>
                        <div className="border rounded-md">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                    <TableHead>Claim ID</TableHead>
                                    <TableHead>Amount</TableHead>
                                    <TableHead>Trust Score</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {getRecentHighRiskClaims(selectedHospital.name).length > 0 ? (
                                        getRecentHighRiskClaims(selectedHospital.name).map(claim => (
                                            <TableRow key={claim.id}>
                                                <TableCell className="font-mono text-xs">{claim.id}</TableCell>
                                                <TableCell>₹{claim.amount.toLocaleString()}</TableCell>
                                                <TableCell className="text-red-500 font-bold">{claim.trustScore}%</TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={3} className="text-center text-muted-foreground">No recent high-risk claims.</TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                     <div>
                        <h4 className="font-semibold mb-2 flex items-center gap-2"><Gavel className="w-4 h-4"/> Penalty History</h4>
                        <div className="border rounded-md">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Reason</TableHead>
                                    <TableHead>Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {getPenaltyHistory(selectedHospital.id).length > 0 ? (
                                        getPenaltyHistory(selectedHospital.id).map(penalty => (
                                            <TableRow key={penalty.id}>
                                                <TableCell className="text-xs">{penalty.date}</TableCell>
                                                <TableCell className="text-xs">{penalty.reason}</TableCell>
                                                <TableCell className="text-xs font-bold text-red-400">
                                                    {penalty.action}
                                                    {penalty.amount && ` (₹${penalty.amount.toLocaleString()})`}
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={3} className="text-center text-muted-foreground">No penalty history found.</TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                  </div>
                </ScrollArea>
                <DialogFooter>
                    <Button variant="secondary" onClick={handleDownloadReport}><Download className="mr-2 h-4 w-4"/> Download Comprehensive Report</Button>
                </DialogFooter>
            </DialogContent>
        )}
      </Dialog>
    </DashboardCard>
  );
}
