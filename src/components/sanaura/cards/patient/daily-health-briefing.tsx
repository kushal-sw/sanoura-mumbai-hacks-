'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Sparkles, Calendar, Pill, Heart } from 'lucide-react';
import { getDailyHealthBriefing } from '@/lib/actions';
import type { DailyHealthBriefingOutput } from '@/ai/schemas/daily-health-briefing';
import { patientData, prescriptionData, appointmentHistory } from '@/lib/data';
import { Button } from '@/components/ui/button';

export default function DailyHealthBriefing() {
    const [briefing, setBriefing] = useState<DailyHealthBriefingOutput | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchBriefing() {
            setIsLoading(true);
            setError(null);
            try {
                // Prepare the input for the AI flow
                const healthSummary = `Current vitals: 72bpm heart rate, 120/80 BP, 95 mg/dL glucose. Current weight 68kg, target is 65kg.`;
                const today = new Date().toLocaleDateString('en-CA'); // Get YYYY-MM-DD format
                
                const todaysAppointments = appointmentHistory
                    .filter(apt => apt.status === 'Upcoming' && new Date(apt.date).toLocaleDateString('en-CA') === today)
                    .map(apt => `${apt.time} with ${apt.doctor}`)
                    .join(', ');

                const currentMedications = prescriptionData.current
                    .map(med => med.name)
                    .join(', ');

                const result = await getDailyHealthBriefing({
                    healthSummary,
                    appointments: todaysAppointments || "No appointments today.",
                    medications: currentMedications,
                });
                setBriefing(result);
            } catch (e) {
                setError('Could not load daily briefing.');
                console.error(e);
            } finally {
                setIsLoading(false);
            }
        }

        fetchBriefing();
    }, []);

    return (
        <div className="relative p-6 rounded-lg bg-gradient-to-br from-primary/20 via-background to-background border border-primary/30">
            <AnimatePresence mode="wait">
                {isLoading && (
                    <motion.div
                        key="loading"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex items-center justify-center min-h-[100px] text-muted-foreground"
                    >
                        <Loader2 className="w-6 h-6 animate-spin mr-3" />
                        <p>Preparing your daily briefing...</p>
                    </motion.div>
                )}
                {error && (
                     <motion.div
                        key="error"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex items-center justify-center min-h-[100px] text-destructive"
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
                        <h3 className="font-headline text-xl font-semibold mb-2 flex items-center gap-2">
                           <Sparkles className="w-5 h-5 text-accent" />
                           {briefing.greeting}
                        </h3>
                        <p className="text-muted-foreground mb-4">{briefing.mainHighlight}</p>
                        <div className="p-4 rounded-md bg-background/60 border flex items-start gap-3">
                            <div className="mt-1 flex-shrink-0 w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center">
                                <Heart className="w-5 h-5 text-green-400"/>
                            </div>
                            <div>
                                <h4 className="font-semibold text-sm">Today's Health Tip</h4>
                                <p className="text-sm text-muted-foreground">{briefing.healthTip}</p>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
