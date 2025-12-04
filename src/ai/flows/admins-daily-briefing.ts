
'use server';

/**
 * @fileOverview Provides a daily briefing for hospital administrators.
 *
 * - generateAdminsDailyBriefing - A function that creates a briefing based on hospital data.
 * - AdminsDailyBriefingInput - The input type for the function.
 * - AdminsDailyBriefingOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import {
    AdminsDailyBriefingInputSchema,
    AdminsDailyBriefingOutputSchema,
    type AdminsDailyBriefingInput,
    type AdminsDailyBriefingOutput,
} from '@/ai/schemas/admins-daily-briefing';

export async function generateAdminsDailyBriefing(input: AdminsDailyBriefingInput): Promise<AdminsDailyBriefingOutput> {
  return adminsDailyBriefingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'adminsDailyBriefingPrompt',
  input: { schema: AdminsDailyBriefingInputSchema },
  output: { schema: AdminsDailyBriefingOutputSchema },
  prompt: `You are a highly efficient AI assistant for a hospital administrator.
  Your task is to generate a concise, actionable daily briefing to help the admin prioritize their day.

  Based on the data provided:
  1.  Identify and list up to 2 "Operational Alerts". These are the most urgent issues needing attention from the operational data.
  2.  List up to 2 "Key Events" for the day from the provided schedule.
  3.  Provide the single most important "Priority Task" from the pending tasks list. If the task involves a number (e.g. 3 requests), add a badge.

  Operational Data: {{{operationalData}}}
  Today's Events: {{{todaysEvents}}}
  Pending Tasks: {{{pendingTasks}}}

  Keep the tone professional and to the point.
  `,
});

const adminsDailyBriefingFlow = ai.defineFlow(
  {
    name: 'adminsDailyBriefingFlow',
    inputSchema: AdminsDailyBriefingInputSchema,
    outputSchema: AdminsDailyBriefingOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
