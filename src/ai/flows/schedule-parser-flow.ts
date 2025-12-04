'use server';

/**
 * @fileOverview Parses natural language text into a structured weekly schedule.
 *
 * - parseScheduleRequest - A function that takes a text-based schedule request and returns a structured schedule object.
 * - ScheduleParserInput - The input type for the function.
 * - ScheduleParserOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import {
  ScheduleParserInputSchema,
  ScheduleParserOutputSchema,
  type ScheduleParserInput,
  type ScheduleParserOutput,
} from '@/ai/schemas/schedule-parser';

export async function parseScheduleRequest(input: ScheduleParserInput): Promise<ScheduleParserOutput> {
  return scheduleParserFlow(input);
}

const prompt = ai.definePrompt({
  name: 'scheduleParserPrompt',
  input: { schema: ScheduleParserInputSchema },
  output: { schema: ScheduleParserOutputSchema },
  prompt: `You are an intelligent scheduling assistant. Your task is to parse a user's natural language request and convert it into a structured 7-day schedule object (Monday to Sunday).

  - "Weekdays" are Monday, Tuesday, Wednesday, Thursday, and Friday.
  - "Weekends" are Saturday and Sunday.
  - If a day is not specified, assume it is 'OFF'.
  - Interpret common shift patterns (e.g., "morning shift" could be 7am-3pm, "evening" 3pm-11pm, "night" 11pm-7am). If a time is given, use that exactly.
  - The output must be a valid JSON object conforming to the output schema.

  Request:
  {{{request}}}
  `,
});

const scheduleParserFlow = ai.defineFlow(
  {
    name: 'scheduleParserFlow',
    inputSchema: ScheduleParserInputSchema,
    outputSchema: ScheduleParserOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
        throw new Error("Failed to parse schedule request.");
    }
    return output;
  }
);
