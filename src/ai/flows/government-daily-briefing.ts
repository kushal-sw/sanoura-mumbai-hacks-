'use server';

/**
 * @fileOverview Provides a daily briefing for government healthcare officers.
 *
 * - generateGovernmentDailyBriefing - A function that creates a briefing based on national healthcare data.
 * - GovernmentDailyBriefingInput - The input type for the function.
 * - GovernmentDailyBriefingOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import {
    GovernmentDailyBriefingInputSchema,
    GovernmentDailyBriefingOutputSchema,
    type GovernmentDailyBriefingInput,
    type GovernmentDailyBriefingOutput,
} from '@/ai/schemas/government-daily-briefing';

export async function generateGovernmentDailyBriefing(input: GovernmentDailyBriefingInput): Promise<GovernmentDailyBriefingOutput> {
  return governmentDailyBriefingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'governmentDailyBriefingPrompt',
  input: { schema: GovernmentDailyBriefingInputSchema },
  output: { schema: GovernmentDailyBriefingOutputSchema },
  prompt: `You are a highly efficient AI assistant for a government healthcare officer.
  Your task is to generate a concise, actionable daily briefing to help the officer prioritize their day.

  Based on the data provided:
  1.  Start with a professional greeting: "Good Morning, Officer!".
  2.  Identify and list up to 2 "Fraud & Risk Alerts". These are the most urgent claims or patterns needing investigation. For each, include a specific claim ID if provided.
  3.  List up to 2 "Policy & Compliance" highlights for the day from the provided policy updates.
  4.  Provide the single most important "Priority Action" from the pending tasks list. Determine the most logical action ('NavigateToClaims' or 'NavigateToPolicy').

  High-Risk Claims Data: {{{highRiskClaims}}}
  Policy & Compliance Updates: {{{policyUpdates}}}
  Priority Tasks: {{{priorityTasks}}}

  Keep the tone professional and to the point.
  `,
});

const governmentDailyBriefingFlow = ai.defineFlow(
  {
    name: 'governmentDailyBriefingFlow',
    inputSchema: GovernmentDailyBriefingInputSchema,
    outputSchema: GovernmentDailyBriefingOutputSchema,
  },
  async (input) => {
    try {
      const { output } = await prompt(input);
      return output!;
    } catch (error) {
      console.error("Error in governmentDailyBriefingFlow:", error);
      // Return a fallback briefing in case of an error (e.g., rate limiting)
      return {
        greeting: "Good Morning, Officer!",
        fraudAlerts: [
          { text: "AI briefing unavailable due to high traffic. Please review claims manually." }
        ],
        policyHighlights: ["Check for new policy updates."],
        priorityTask: {
          text: "Manually review high-risk claims.",
          action: "NavigateToClaims",
          badge: "Action Required"
        }
      };
    }
  }
);
