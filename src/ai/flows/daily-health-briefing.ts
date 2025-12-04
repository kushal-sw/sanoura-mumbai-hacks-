'use server';

/**
 * @fileOverview Provides a daily health briefing for patients.
 *
 * - generateDailyBriefing - A function that creates a briefing based on patient data.
 * - DailyHealthBriefingInput - The input type for the function.
 * - DailyHealthBriefingOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import {
    DailyHealthBriefingInputSchema,
    DailyHealthBriefingOutputSchema,
    type DailyHealthBriefingInput,
    type DailyHealthBriefingOutput,
} from '@/ai/schemas/daily-health-briefing';

export async function generateDailyBriefing(input: DailyHealthBriefingInput): Promise<DailyHealthBriefingOutput> {
  return dailyHealthBriefingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'dailyHealthBriefingPrompt',
  input: { schema: DailyHealthBriefingInputSchema },
  output: { schema: DailyHealthBriefingOutputSchema },
  prompt: `You are a friendly and encouraging AI health assistant.
  Your task is to generate a brief, positive, and actionable daily health summary for a patient.
  The patient's name is Priya. Start with a warm greeting.

  Based on the data provided:
  1.  Provide a single, concise reminder for any appointments scheduled for "Today". If none, say something nice about having a clear schedule.
  2.  Provide a single, concise reminder about their current medications.
  3.  Provide a simple, actionable health tip for the day based on their health summary.

  Patient's Health Summary: {{{healthSummary}}}
  Today's Appointments: {{{appointments}}}
  Current Medications: {{{medications}}}

  Keep the tone light and encouraging. Do not invent medical advice.
  `,
});

const dailyHealthBriefingFlow = ai.defineFlow(
  {
    name: 'dailyHealthBriefingFlow',
    inputSchema: DailyHealthBriefingInputSchema,
    outputSchema: DailyHealthBriefingOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
