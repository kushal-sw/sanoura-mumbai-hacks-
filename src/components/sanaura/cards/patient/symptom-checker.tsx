'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2, Search, AlertTriangle, Info, Shield, Activity, CalendarDays, Plus, Bot } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { DashboardCard } from '@/components/sanaura/dashboard-card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { getSymptomAnalysis } from '@/lib/actions';
import type { SymptomCheckerOutput } from '@/ai/schemas/symptom-checker';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';

const formSchema = z.object({
  symptoms: z.string().min(10, 'Please describe your symptoms in more detail (at least 10 characters).'),
});

export default function SymptomChecker({ onBookAppointment }: { onBookAppointment: () => void }) {
  const [result, setResult] = useState<SymptomCheckerOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { symptoms: '' },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setError(null);
    setResult(null);
    try {
      const analysisResult = await getSymptomAnalysis(values);
      setResult(analysisResult);
    } catch (e) {
      setError('Failed to analyze symptoms. The AI model might be temporarily unavailable. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  }

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'Mild': return 'bg-green-500/20 text-green-300 border-green-500/30';
      case 'Moderate': return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
      case 'See a doctor soon': return 'bg-orange-500/20 text-orange-300 border-orange-500/30';
      case 'Seek immediate attention': return 'bg-red-500/20 text-red-300 border-red-500/30';
      default: return 'bg-secondary';
    }
  };

  const isSerious = (severity: string) => {
    return severity === 'See a doctor soon' || severity === 'Seek immediate attention';
  };

  return (
    <DashboardCard>
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-lg font-headline font-semibold flex items-center gap-2">
          <Bot className="w-5 h-5 text-primary" />
          AI Symptom Checker
        </h3>
      </div>
      <p className="text-sm text-muted-foreground mb-4">Powered by the <span className="font-semibold text-foreground">Patient Health Risk Agent</span>.</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Form Section */}
        <div className="space-y-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="symptoms"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Describe your symptoms</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., I have a persistent dry cough, a mild fever, and feel very tired..."
                        {...field}
                        rows={8}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyzing...</>
                ) : (
                  "Analyze Symptoms with AI"
                )}
              </Button>
            </form>
          </Form>
        </div>

        {/* Results Section */}
        <div className="border rounded-lg p-4 bg-secondary/30 relative min-h-[300px]">
          <AnimatePresence mode="wait">
            {isLoading && (
              <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 flex flex-col items-center justify-center bg-secondary/50 backdrop-blur-sm z-10 rounded-lg">
                <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary" />
                <p className="font-semibold">AI is analyzing your symptoms...</p>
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
                <Activity className="w-12 h-12 mb-4" />
                <h4 className="font-semibold">Analysis will appear here</h4>
                <p className="text-sm">Describe your symptoms to get started.</p>
              </motion.div>
            )}
            {result && (
              <motion.div key="result" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                <h4 className="font-headline text-lg font-semibold">Possible Conditions</h4>
                <div className="space-y-3">
                  {result.possibleConditions.map((item, index) => (
                    <div key={index} className="p-4 bg-background/50 rounded-lg border">
                      <div className="flex justify-between items-start">
                        <h5 className="font-semibold">{item.condition}</h5>
                        <Badge className={cn("capitalize", getSeverityBadge(item.severity))}>
                          {item.severity}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
                      
                      <Separator className="my-3" />
                      
                      <h6 className="font-semibold text-sm mb-2">Suggested Actions</h6>
                      <div className="space-y-2">
                        {item.suggestedActions.map((action, i) => (
                          <div key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Plus className="w-4 h-4 text-accent" />
                            <span>{action}</span>
                          </div>
                        ))}
                      </div>

                      {isSerious(item.severity) && (
                        <Button size="sm" className="mt-4 w-full" onClick={onBookAppointment}>
                          <CalendarDays className="mr-2 h-4 w-4"/>
                          Book an Appointment
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
                <Alert variant="destructive" className="bg-amber-900/40 border-amber-600/50 text-amber-200 [&>svg]:text-amber-400">
                  <Shield className="h-4 w-4" />
                  <AlertTitle>Disclaimer</AlertTitle>
                  <AlertDescription>
                    {result.disclaimer}
                  </AlertDescription>
                </Alert>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </DashboardCard>
  );
}