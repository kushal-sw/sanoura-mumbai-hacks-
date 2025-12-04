
'use client';
import { useState, useMemo } from 'react';
import { ClipboardList, Check, X, Eye, Info, FileText, Printer, File as FileIcon, BarChart, File } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { DashboardCard } from '@/components/sanaura/dashboard-card';
import { claims as initialClaims, type claims as ClaimsType, aiAlerts } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';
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

type Claim = (typeof initialClaims)[0];
type FileItem = { name: string; type: 'claim' | 'transaction' | 'log'; id: string; };

const fileIcons: { [key: string]: React.ReactNode } = {
  claim: <FileIcon className="w-4 h-4 text-purple-400" />,
  transaction: <BarChart className="w-4 h-4 text-blue-400" />,
  log: <File className="w-4 h-4 text-green-400" />,
};


export default function ClaimsQueue() {
  const { toast } = useToast();
  const [claims, setClaims] = useState(initialClaims);
  const [selectedFileContent, setSelectedFileContent] = useState<{name: string, id: string, content: string} | null>(null);

  const getScoreColor = (score: number) => {
    if (score < 40) return 'text-red-500';
    if (score < 70) return 'text-amber-500';
    return 'text-green-500';
  };

  const formatAmount = (amount: number) => {
    if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(1)}L`;
    }
    return `₹${(amount / 1000).toFixed(0)}k`;
  };

  const handleClaimAction = (claimId: string, action: 'Approve' | 'Reject') => {
    setClaims((prev) => prev.filter((c) => c.id !== claimId));
    toast({
      title: `Claim ${action}d`,
      description: `Claim ${claimId} has been ${action.toLowerCase()}d.`,
    });
  };

  const getAssociatedFiles = (claimId: string): FileItem[] => {
    const alert = aiAlerts.find(a => a.claimId === claimId);
    if (alert?.details?.files) {
        return alert.details.files;
    }
    // For non-alert claims, generate default files
    return [
        { name: `Claim Form ${claimId}`, type: 'claim', id: `${claimId}-form` },
        { name: `System Log - Standard`, type: 'log', id: `${claimId}-log` },
    ];
  }
  
  const handlePrint = (contentId: string) => {
    const content = document.getElementById(contentId);
    if (content) {
        const printWindow = window.open('', '', 'height=800,width=800');
        if (printWindow) {
            printWindow.document.write('<html><head><title>Print</title>');
            printWindow.document.write('<link rel="stylesheet" href="https://rsms.me/inter/inter.css">');
            printWindow.document.write('<style>body { font-family: "Inter", sans-serif; padding: 20px; } table { width: 100%; border-collapse: collapse; } td, th { border: 1px solid #ddd; padding: 8px;} pre { white-space: pre-wrap; word-wrap: break-word; font-family: monospace; }</style>');
            printWindow.document.write('</head><body>');
            printWindow.document.write(content.innerHTML);
            printWindow.document.write('</body></html>');
            printWindow.document.close();
            printWindow.focus();
            setTimeout(() => {
                printWindow.print();
                printWindow.close();
            }, 250);
        }
    }
  }

  const getFileContent = (claim: Claim, file: FileItem): string => {
    const timestamp = new Date().toISOString();
    const alert = aiAlerts.find(a => a.claimId === claim.id);

    switch (file.type) {
      case 'claim':
        return `
  OFFICIAL CLAIM DOCUMENT
  -----------------------
  Claim ID: ${claim.id}
  File ID: ${file.id}
  Generated: ${timestamp}

  Patient Details:
    ID: ${claim.patientId}

  Provider Details:
    Name: ${claim.hospital}
    
  Claim Details:
    Procedure: ${claim.procedure}
    Diagnosis: ${claim.diagnosis}
    Amount Billed: ₹${claim.amount.toLocaleString()}
  
  -- End of Document --
        `;
      case 'transaction':
        return `
  TRANSACTION HISTORY LOG
  -----------------------
  Associated Claim: ${claim.id}
  Provider: ${claim.hospital}
  File ID: ${file.id}
  Generated: ${timestamp}

  RECENT TRANSACTIONS (Last 7 Days):
  - ID: TR-9875, Date: 2024-07-28, Type: Billing, Amount: ₹12,000, Status: Submitted
  - ID: TR-9874, Date: 2024-07-28, Type: Billing, Amount: ₹8,500, Status: Submitted
  - ID: TR-9873, Date: 2024-07-27, Type: Billing, Amount: ₹11,200, Status: Submitted
  
  Note: Displaying 3 of 28 recent transactions. High frequency detected.
  
  -- End of Log --
        `;
      case 'log':
        if (alert) {
          return `
  SYSTEM LOG: AI ANOMALY DETECTION
  ---------------------------------
  Log ID: ${file.id}
  Timestamp: ${timestamp}
  Event: ANOMALY_DETECTED
  Associated Claim: ${claim.id}

  Confidence Score: ${alert?.confidence}%
  Rule Triggered: '${alert?.details?.reasoning.split("'")[1] || 'High Frequency Anomaly'}'

  Description:
  ${alert?.details?.reasoning || 'AI analysis detected a significant deviation from normal patterns.'}

  Action Taken:
  Flagged claim ${claim.id} for manual review.

  -- End of Log --
        `;
        }
        return `
  SYSTEM LOG: STANDARD PROCESSING
  ---------------------------------
  Log ID: ${file.id}
  Timestamp: ${timestamp}
  Event: STANDARD_PROCESS
  Associated Claim: ${claim.id}

  Description:
  Claim passed all automated checks. No anomalies detected.
  AI Trust Score: ${claim.trustScore}%

  Action Taken:
  Queued for standard approval.

  -- End of Log --
        `;
      default:
        return 'File content not available.';
    }
  };
  
  const openFileViewer = (claim: Claim, file: FileItem) => {
    const content = getFileContent(claim, file);
    setSelectedFileContent({ name: file.name, id: file.id, content });
  };

  return (
    <DashboardCard className="col-span-1 lg:col-span-3">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-headline font-semibold flex items-center gap-2">
          <ClipboardList className="w-5 h-5 text-primary" />
          Claims Processing Queue
        </h3>
      </div>
      <Separator />

      <ScrollArea className="h-[300px] w-full pr-3">
        <div className="space-y-3 pt-2">
          <AnimatePresence>
            {claims.map((claim) => (
              <motion.div
                key={claim.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20, transition: { duration: 0.2 } }}
                className="flex items-center gap-4 p-4 rounded-lg bg-secondary/50"
              >
                <div className="flex-1" id={`claim-label-${claim.id}`}>
                  <p className="font-semibold">{claim.hospital}</p>
                  <p className="text-sm text-muted-foreground">
                    {claim.id} • {formatAmount(claim.amount)}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">AI Trust Score</p>
                    <p className={cn('text-2xl font-bold', getScoreColor(claim.trustScore))}>
                      {claim.trustScore}%
                    </p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button size="sm" variant="outline" className="h-8">
                          <Eye className="mr-2 h-4 w-4" />
                          View Details
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl print:max-w-full print:border-none print:shadow-none" id={`claim-details-${claim.id}`}>
                        <DialogHeader className="print:hidden">
                          <DialogTitle>Claim Details: {claim.id}</DialogTitle>
                          <DialogDescription>
                            Review the details of the claim and the AI analysis.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <h4 className="font-semibold">Claim Information</h4>
                            <div className="text-sm text-muted-foreground grid grid-cols-2 gap-x-4 gap-y-1 mt-2">
                              <span>Patient ID:</span><span className="font-medium text-foreground">{claim.patientId}</span>
                              <span>Hospital:</span><span className="font-medium text-foreground">{claim.hospital}</span>
                              <span>Amount:</span><span className="font-medium text-foreground">{formatAmount(claim.amount)} (₹{claim.amount.toLocaleString()})</span>
                              <span>Procedure:</span><span className="font-medium text-foreground">{claim.procedure}</span>
                              <span>Diagnosis:</span><span className="font-medium text-foreground">{claim.diagnosis}</span>
                            </div>
                          </div>
                          <Separator />
                           <div>
                            <h4 className="font-semibold">AI Analysis</h4>
                             <div className="flex items-start gap-4 mt-2 p-3 rounded-md" style={{backgroundColor: `hsla(var(--${claim.trustScore > 50 ? 'accent' : 'destructive'}) / 0.1)`}}>
                                <Info className={`w-5 h-5 mt-1 shrink-0 ${claim.trustScore > 50 ? 'text-accent' : 'text-destructive'}`} />
                                <div>
                                    <p className={cn("font-semibold mb-1", getScoreColor(claim.trustScore))}>
                                        AI Trust Score: {claim.trustScore}%
                                    </p>
                                    <p className="text-sm text-muted-foreground">{claim.aiReason}</p>
                                </div>
                            </div>
                          </div>
                          <Separator />
                          <div>
                            <h4 className="font-semibold">Associated Files</h4>
                            <div className="mt-2 space-y-2">
                                {getAssociatedFiles(claim.id).map(file => (
                                     <div key={file.id} className="flex items-center justify-between p-2 rounded-md border bg-background/50">
                                        <div className="flex items-center gap-2">
                                            {fileIcons[file.type]}
                                            <p className="text-sm font-medium">{file.name}</p>
                                        </div>
                                        <Button size="sm" variant="ghost" onClick={() => openFileViewer(claim, file)}>View File</Button>
                                    </div>
                                ))}
                                {getAssociatedFiles(claim.id).length === 0 && (
                                    <p className="text-sm text-muted-foreground text-center py-2">No associated files for this claim.</p>
                                )}
                            </div>
                          </div>
                        </div>
                        <div className="flex justify-between gap-2 mt-4 print:hidden">
                           <Button variant="outline" onClick={() => handlePrint(`claim-details-${claim.id}`)}><Printer className="mr-2 h-4 w-4" />Print Details</Button>
                           <div className="flex gap-2">
                            <DialogClose asChild>
                                <Button
                                    size="sm"
                                    className="h-9 bg-green-600 hover:bg-green-700 text-white"
                                    onClick={() => handleClaimAction(claim.id, 'Approve')}
                                    >
                                    <Check className="mr-2 h-4 w-4" /> Approve
                                </Button>
                            </DialogClose>
                            <DialogClose asChild>
                                <Button
                                size="sm"
                                variant="destructive"
                                className="h-9"
                                onClick={() => handleClaimAction(claim.id, 'Reject')}
                                >
                                <X className="mr-2 h-4 w-4" /> Reject
                                </Button>
                            </DialogClose>
                           </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {claims.length === 0 && (
            <div className="text-center py-10 text-muted-foreground">
              <p>No claims in the queue.</p>
            </div>
          )}
        </div>
      </ScrollArea>
       <Dialog open={!!selectedFileContent} onOpenChange={(open) => !open && setSelectedFileContent(null)}>
        <DialogContent className="max-w-2xl">
          {selectedFileContent && (
            <>
              <DialogHeader>
                <DialogTitle>File: {selectedFileContent.name}</DialogTitle>
                <DialogDescription>Content of {selectedFileContent.id}</DialogDescription>
              </DialogHeader>
              <div id={`file-content-${selectedFileContent.id}`} className="mt-4 p-4 rounded-md bg-secondary/50 border max-h-96 overflow-y-auto">
                <pre className="text-sm whitespace-pre-wrap font-mono">{selectedFileContent.content}</pre>
              </div>
              <DialogFooter>
                <DialogClose asChild><Button variant="outline">Close</Button></DialogClose>
                <Button onClick={() => handlePrint(`file-content-${selectedFileContent.id}`)}><Printer className="mr-2 h-4 w-4" />Print File</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </DashboardCard>
  );
}
