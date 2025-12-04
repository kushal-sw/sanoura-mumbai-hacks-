
'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, Info, AlertTriangle, CheckCircle2, Clock, FileText, BarChart, ShieldCheck, File, TrendingUp, BrainCircuit, Loader2 } from 'lucide-react';
import type { Role, Alert } from '@/lib/data';
import { aiAlerts as initialAiAlerts, dynamicAiAlerts } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { SanauraLogo } from '../icons';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { SidebarHeader, SidebarContent, useSidebar } from '@/components/ui/sidebar';

const urgencyMap: any = {
  critical: {
    icon: <AlertTriangle className="w-5 h-5 text-red-400" />,
    borderColor: 'border-red-500/50',
    bgColor: 'bg-red-900/20',
    confidenceColor: 'bg-red-500',
    primaryButtonClass: 'bg-red-600 hover:bg-red-700 text-white',
  },
  warning: {
    icon: <AlertTriangle className="w-5 h-5 text-amber-400" />,
    borderColor: 'border-amber-500/50',
    bgColor: 'bg-amber-900/20',
    confidenceColor: 'bg-amber-500',
    primaryButtonClass: 'bg-amber-600 hover:bg-amber-700 text-white',
  },
  suggestion: {
    icon: <TrendingUp className="w-5 h-5 text-blue-400" />,
    borderColor: 'border-blue-500/50',
    bgColor: 'bg-blue-900/20',
    confidenceColor: 'bg-blue-500',
    primaryButtonClass: 'bg-green-600 hover:bg-green-700 text-white',
  },
  info: {
    icon: <Info className="w-5 h-5 text-blue-400" />,
    borderColor: 'border-blue-500/50',
    bgColor: 'bg-blue-900/20',
    confidenceColor: 'bg-blue-500',
    primaryButtonClass: 'bg-blue-600 hover:bg-blue-700 text-white',
  },
};

const fileIcons: { [key: string]: React.ReactNode } = {
  claim: <FileText className="w-4 h-4 text-purple-400" />,
  transaction: <BarChart className="w-4 h-4 text-blue-400" />,
  log: <File className="w-4 h-4 text-green-400" />,
};

export default function AiSidebar({ role }: { role: Role }) {
  const { toast } = useToast();
  const { state } = useSidebar();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [unseenAlerts, setUnseenAlerts] = useState<Alert[]>([]);
  const [pendingAction, setPendingAction] = useState<{ alertId: number, actionLabel: string } | null>(null);

  useEffect(() => {
    const roleSpecificInitialAlerts = initialAiAlerts.filter(
      (alert) => alert.role === role || alert.role === 'All'
    );
    setAlerts(roleSpecificInitialAlerts);

    const roleSpecificDynamicAlerts = dynamicAiAlerts.filter(
      (alert) => alert.role === role || alert.role === 'All'
    );
    setUnseenAlerts(roleSpecificDynamicAlerts);
  }, [role]);

  useEffect(() => {
    if (unseenAlerts.length === 0) return;
  
    const interval = setInterval(() => {
      setUnseenAlerts(prevUnseen => {
        if (prevUnseen.length > 0) {
          const [nextAlert, ...remaining] = prevUnseen;
          setAlerts(currentAlerts => {
            if (currentAlerts.some(a => a.id === nextAlert.id)) {
              return currentAlerts;
            }
            return [nextAlert, ...currentAlerts];
          });
          return remaining;
        }
        // Clear interval when no unseen alerts are left
        clearInterval(interval);
        return [];
      });
    }, 15000);
  
    // Cleanup function
    return () => clearInterval(interval);
  }, [unseenAlerts]);

  const handleDismiss = (alertId: number) => {
    setAlerts((prev) => prev.filter((a) => a.id !== alertId));
  };
  
  const handleConfirmAction = () => {
    if (!pendingAction) return;

    toast({
      title: '✅ Action Confirmed',
      description: `"${pendingAction.actionLabel}" has been successfully executed.`,
    });
    handleDismiss(pendingAction.alertId);
    setPendingAction(null);
  };

  const renderActionButton = (alert: Alert, action: { label: string; variant: any }, isPrimary: boolean) => {
    const alertStyle = urgencyMap[alert.urgency] || urgencyMap.info;
    const buttonBaseClass = "h-9 w-full text-xs truncate rounded-lg";

    // "Manual Review" and "View Details" buttons open a detailed dialog
    if (action.label === 'Manual Review' || action.label === 'View Details') {
      if (!alert.details) {
        return (
          <Button size="sm" variant="secondary" className={`${buttonBaseClass} bg-slate-700 hover:bg-slate-600`}>
             <span className="truncate">{action.label}</span>
          </Button>
        );
      }
      return (
         <Dialog key={action.label}>
           <DialogTrigger asChild>
             <Button size="sm" variant="secondary" className={`${buttonBaseClass} bg-slate-700 hover:bg-slate-600`}>
                <span className="truncate">{action.label}</span>
             </Button>
           </DialogTrigger>
           <DialogContent className="max-w-2xl">
             <DialogHeader>
               <DialogTitle>Manual Review: {alert.title}</DialogTitle>
               <DialogDescription>
                 AI has flagged this for review with {alert.confidence}% confidence.
               </DialogDescription>
             </DialogHeader>
             <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
               <div>
                 <h4 className="font-semibold text-base mb-2 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-accent" />
                   AI Reasoning
                 </h4>
                 <p className="text-sm text-muted-foreground bg-secondary/50 p-3 rounded-md">
                   {alert.details?.reasoning}
                 </p>
               </div>
               <Separator />
               <div>
                 <h4 className="font-semibold text-base mb-2">Associated Files</h4>
                 <div className="space-y-2">
                   {alert.details?.files.map(file => (
                     <div key={file.id} className="flex items-center justify-between p-2 rounded-md border bg-secondary/50">
                       <div className="flex items-center gap-2">
                         {fileIcons[file.type]}
                         <span className="font-medium text-sm">{file.name}</span>
                       </div>
                       <Button size="sm" variant="ghost">View File</Button>
                     </div>
                   ))}
                 </div>
               </div>
             </div>
           </DialogContent>
         </Dialog>
      );
    }
    
    // All other primary actions open a confirmation dialog
    return (
      <AlertDialogTrigger asChild>
        <Button
          onClick={() => setPendingAction({ alertId: alert.id, actionLabel: action.label })}
          size="sm"
          className={`${buttonBaseClass} ${isPrimary ? alertStyle.primaryButtonClass : 'bg-slate-700 hover:bg-slate-600'}`}
        >
          <span className="truncate">{action.label}</span>
        </Button>
      </AlertDialogTrigger>
    );
  };

  return (
    <>
      <SidebarHeader>
        <div className="p-2 flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-teal-400 to-blue-600 rounded-lg">
            <BrainCircuit className="h-6 w-6 text-white" />
          </div>
          {state === 'expanded' && (
            <div>
              <h2 className="text-lg font-headline font-semibold">AI Agent</h2>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-green-500"></div>
                <p className="text-xs text-muted-foreground">Active</p>
              </div>
            </div>
          )}
        </div>
      </SidebarHeader>
      <Separator />
      <SidebarContent>
        {alerts.length > 0 ? (
          <ScrollArea className="h-full">
            <AlertDialog>
              <div className="p-4 space-y-4">
                <AnimatePresence>
                  {alerts.map((alert) => {
                    const alertStyle = urgencyMap[alert.urgency] || urgencyMap.info;
                    return (
                      <motion.div
                        key={alert.id}
                        layout
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                        className={`p-4 rounded-lg border ${alertStyle.borderColor} ${alertStyle.bgColor} space-y-3`}
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex items-start gap-2">
                            {alertStyle.icon}
                            <h4 className="font-semibold text-sm text-white flex-1">{alert.title}</h4>
                          </div>
                          <Button variant="ghost" size="icon" className="w-6 h-6 -mr-2 -mt-2 shrink-0" onClick={() => handleDismiss(alert.id)}>
                            <X className="w-4 h-4 text-slate-400 hover:text-white" />
                          </Button>
                        </div>
                        {state === 'expanded' && (
                          <>
                            <p className="text-sm text-slate-300">{alert.description}</p>
                            <div className="space-y-2">
                              <div className="flex justify-between text-xs font-medium text-slate-300">
                                <label>AI Confidence</label>
                                <span>{alert.confidence}%</span>
                              </div>
                              <div className="w-full bg-slate-700/50 h-1 rounded-full">
                                <div className={`h-1 rounded-full ${alertStyle.confidenceColor}`} style={{ width: `${alert.confidence}%` }}></div>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2 pt-2">
                              {alert.actions.map((action, index) => (
                                <div key={action.label}>{renderActionButton(alert, action, index === 0)}</div>
                              ))}
                            </div>
                            <div className="flex items-center gap-2 text-slate-400 pt-2">
                              <Clock className="w-3 h-3" />
                              <span className="text-xs">{alert.timestamp}</span>
                            </div>
                          </>
                        )}
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    You are about to perform the action: <strong className="text-foreground">{pendingAction?.actionLabel}</strong>. This may have significant consequences.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel onClick={() => setPendingAction(null)}>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleConfirmAction}>
                    Confirm Action
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </ScrollArea>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-4 text-center">
            <Bell className="w-8 h-8 mx-auto mb-2" />
            {state === 'expanded' && <p>No new alerts.</p>}
          </div>
        )}
      </SidebarContent>
    </>
  );
}
