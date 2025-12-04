'use client';

import { useState, useRef, useEffect } from 'react';
import { Mic, Loader2, FileText, Save, Bot, Square } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { DashboardCard } from '@/components/sanaura/dashboard-card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { getClinicalNote } from '@/lib/actions';
import type { ClinicalNoteScribeOutput } from '@/ai/schemas/clinical-note-scribe';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

export default function AiClinicalScribe() {
  const [transcript, setTranscript] = useState('');
  const [structuredNote, setStructuredNote] = useState<ClinicalNoteScribeOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const recordingTimer = useRef<NodeJS.Timeout | null>(null);

  const handleMicClick = () => {
    if (isRecording) {
      // Stop recording
      if (recordingTimer.current) {
        clearTimeout(recordingTimer.current);
        recordingTimer.current = null;
      }
      setIsRecording(false);
    } else {
      // Start recording
      setIsRecording(true);
      setTranscript(''); // Clear previous transcript
      
      // Simulate recording for 5 seconds
      recordingTimer.current = setTimeout(() => {
        setIsRecording(false);
        setTranscript("Patient is a 45-year-old male presenting with chest pain and shortness of breath. On examination, vitals are stable. ECG shows ST elevation in leads V1 to V4. My tentative diagnosis is an acute anteroseptal myocardial infarction. The plan is to admit the patient to the CCU, start thrombolytic therapy with Alteplase, and consult cardiology for an urgent PCI.");
        toast({
          title: "Transcript Captured",
          description: "Your dictation has been transcribed.",
        });
      }, 5000);
    }
  };

  useEffect(() => {
    // Cleanup timer on component unmount
    return () => {
      if (recordingTimer.current) {
        clearTimeout(recordingTimer.current);
      }
    };
  }, []);

  const handleGenerateNote = async () => {
    if (transcript.length < 20) {
      toast({
        variant: 'destructive',
        title: 'Transcript too short',
        description: 'Please provide more details in the transcript.',
      });
      return;
    }
    setIsLoading(true);
    setError(null);
    setStructuredNote(null);
    try {
      const result = await getClinicalNote({ transcript });
      setStructuredNote(result);
    } catch (e) {
      setError('Failed to generate note. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSaveNote = () => {
      toast({
          title: "✅ Note Saved",
          description: "The clinical note has been saved to the patient's record."
      })
      setStructuredNote(null);
      setTranscript('');
  }

  return (
    <DashboardCard>
      <h3 className="text-lg font-headline font-semibold flex items-center gap-2 mb-1">
        <Bot className="w-5 h-5 text-primary" />
        AI Clinical Scribe
      </h3>
       <p className="text-sm text-muted-foreground mb-4">Powered by the <span className="font-semibold text-foreground">SOAP Note Scribe Agent</span>.</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
             <Button 
                size="icon" 
                className={cn(
                    "h-12 w-12 rounded-full transition-all duration-300",
                    isRecording ? 'bg-red-600 hover:bg-red-700 animate-pulse' : 'bg-primary'
                )}
                onClick={handleMicClick}
             >
                {isRecording ? <Square className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
             </Button>
             <div>
                <h4 className="font-semibold">{isRecording ? 'Recording...' : 'Dictate Consultation Summary'}</h4>
                <p className="text-xs text-muted-foreground">
                    {isRecording ? 'Click the button to stop.' : 'Click the mic to start.'}
                </p>
             </div>
          </div>
          <Textarea
            placeholder="Or type your summary here... e.g., 'Patient is a 45-year-old male presenting with chest pain...'"
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            rows={8}
            disabled={isRecording}
          />
          <Button onClick={handleGenerateNote} disabled={isLoading || isRecording || transcript.length < 20} className="w-full">
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileText className="mr-2 h-4 w-4" />}
            Generate Note
          </Button>
        </div>
        
        <div className="border rounded-lg p-4 bg-secondary/30 relative min-h-[300px]">
           <AnimatePresence mode="wait">
            {isLoading && (
              <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 flex flex-col items-center justify-center bg-secondary/50 backdrop-blur-sm z-10 rounded-lg">
                <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary" />
                <p className="font-semibold">AI is structuring the note...</p>
              </motion.div>
            )}
            {!isLoading && !structuredNote && (
              <motion.div key="placeholder" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center h-full text-muted-foreground text-center">
                <FileText className="w-12 h-12 mb-4" />
                <h4 className="font-semibold">Structured note will appear here</h4>
                <p className="text-sm">Dictate or type a summary to get started.</p>
              </motion.div>
            )}
            {structuredNote && (
                <motion.div key="note" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3 text-sm">
                    <h4 className="font-bold text-base">Generated SOAP Note</h4>
                    <div className="space-y-2">
                        <p><strong className="text-primary">Subjective:</strong> {structuredNote.subjective}</p>
                        <p><strong className="text-primary">Objective:</strong> {structuredNote.objective}</p>
                        <p><strong className="text-primary">Assessment:</strong> {structuredNote.assessment}</p>
                        <p><strong className="text-primary">Plan:</strong> {structuredNote.plan}</p>
                    </div>
                    <Separator />
                    <Button onClick={handleSaveNote} className="w-full">
                        <Save className="mr-2 h-4 w-4" />
                        Save to Patient Record
                    </Button>
                </motion.div>
            )}
           </AnimatePresence>
        </div>
      </div>
    </DashboardCard>
  );
}