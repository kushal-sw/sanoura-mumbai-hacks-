'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { BrainCircuit, Loader2, Search, TestTube2, AlertTriangle, Lightbulb } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { DashboardCard } from '@/components/sanaura/dashboard-card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { getAiAssistedDiagnosis } from '@/lib/actions';
import type { AiAssistedDiagnosisOutput } from '@/ai/schemas/ai-assisted-diagnosis';
import { patientHistoryData, type PatientHistory } from '@/lib/data';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

const formSchema = z.object({
  symptoms: z.string().min(10, 'Please provide more details about the symptoms.'),
  patientHistory: z.string().min(10, 'Please provide more details about the patient history.'),
});

export default function AiDiagnosis() {
  const [result, setResult] = useState<AiAssistedDiagnosisOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [patientSearch, setPatientSearch] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<PatientHistory | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      symptoms: '',
      patientHistory: '',
    },
  });
  
  const handlePatientSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const searchTerm = e.target.value;
    setPatientSearch(searchTerm);
    if (searchTerm.length > 2) {
      const foundPatient = patientHistoryData.find(p => 
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        p.id.toLowerCase().includes(searchTerm.toLowerCase())
      );
      if (foundPatient) {
        setSelectedPatient(foundPatient);
        const history = `Age: ${foundPatient.age}, Gender: ${foundPatient.gender}. Conditions: ${foundPatient.conditions.join(', ')}. Allergies: ${foundPatient.allergies.join(', ') || 'None'}. Recent Notes: ${foundPatient.consultations[0]?.notes || 'N/A'}`;
        form.setValue('patientHistory', history);
      } else {
        setSelectedPatient(null);
        form.setValue('patientHistory', '');
      }
    } else {
      setSelectedPatient(null);
      form.setValue('patientHistory', '');
    }
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setError(null);
    setResult(null);
    try {
      const diagnosisResult = await getAiAssistedDiagnosis(values);
      setResult(diagnosisResult);
    } catch (e) {
      setError('Failed to get diagnosis. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <DashboardCard>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-headline font-semibold flex items-center gap-2">
          <BrainCircuit className="w-5 h-5 text-primary" />
          AI Differential Diagnosis
        </h3>
      </div>
      <p className="text-sm text-muted-foreground mb-4 -mt-2">Powered by the <span className="font-semibold text-foreground">Diagnosis Suggestion Agent</span>.</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Form Section */}
        <div className="space-y-6">
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <FormLabel htmlFor="patient-search">Search Patient</FormLabel>
                <div className="relative mt-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    id="patient-search"
                    placeholder="e.g., Rajesh Kumar or P4829" 
                    value={patientSearch}
                    onChange={handlePatientSearch}
                    className="pl-9"
                  />
                </div>
              </div>
              
              <FormField
                control={form.control}
                name="patientHistory"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Patient History</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Patient history will populate here after search..." 
                        {...field} 
                        readOnly={!!selectedPatient}
                        rows={5}
                        className="bg-secondary/50"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="symptoms"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Current Symptoms</FormLabel>
                    <FormControl>
                      <Textarea placeholder="e.g., Fever, persistent cough, and body aches for 3 days..." {...field} rows={5} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Get Diagnosis
              </Button>
            </form>
          </Form>
        </div>

        {/* Results Section */}
        <div className="border rounded-lg p-4 bg-secondary/30 relative min-h-[400px]">
          <AnimatePresence mode="wait">
            {isLoading && (
              <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 flex flex-col items-center justify-center bg-secondary/50 backdrop-blur-sm z-10 rounded-lg">
                <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary" />
                <p className="font-semibold">AI is analyzing symptoms...</p>
              </motion.div>
            )}
            {!isLoading && error && (
                <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center h-full text-destructive text-center">
                    <AlertTriangle className="w-12 h-12 mb-4" />
                    <h4 className="font-semibold">Analysis Failed</h4>
                    <p className="text-sm">{error}</p>
              </motion.div>
            )}
            {!isLoading && !result && !error && (
              <motion.div key="placeholder" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center h-full text-muted-foreground text-center">
                <BrainCircuit className="w-12 h-12 mb-4" />
                <h4 className="font-semibold">Diagnostic analysis will appear here</h4>
                <p className="text-sm">Fill out the form to get AI-powered insights.</p>
              </motion.div>
            )}
            {result && result.diagnoses && (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                 <h4 className="font-headline text-lg font-semibold">Possible Diagnoses</h4>
                <Accordion type="single" collapsible className="w-full" defaultValue="item-0">
                  {result.diagnoses.map((diag, index) => (
                    <AccordionItem value={`item-${index}`} key={index}>
                      <AccordionTrigger className="hover:no-underline">
                        <div className="flex justify-between items-center w-full pr-2">
                            <span className="font-semibold">{diag.diagnosis}</span>
                            <div className="flex items-center gap-2">
                                <Progress value={diag.probability * 100} className="w-20 h-1.5" />
                                <Badge variant="outline" className="font-bold w-16 justify-center">{(diag.probability * 100).toFixed(0)}%</Badge>
                            </div>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="space-y-4 pt-2">
                        <div>
                          <h5 className="font-semibold flex items-center gap-2 mb-1 text-sm text-primary"><Lightbulb className="w-4 h-4"/>Reasoning</h5>
                          <p className="text-xs text-muted-foreground bg-background/50 p-2 rounded-md">{diag.reasoning}</p>
                        </div>
                        <div>
                          <h5 className="font-semibold flex items-center gap-2 mb-1 text-sm text-primary"><TestTube2 className="w-4 h-4"/>Recommended Tests</h5>
                          <div className="flex flex-wrap gap-2">
                            {diag.recommendedTests.map(test => <Badge key={test} variant="secondary">{test}</Badge>)}
                          </div>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </DashboardCard>
  );
}