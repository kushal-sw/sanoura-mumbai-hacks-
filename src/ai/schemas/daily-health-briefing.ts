import { z } from 'zod';

export const DailyHealthBriefingInputSchema = z.object({
  healthSummary: z.string().describe("A brief summary of the patient's current health status and goals."),
  appointments: z.string().describe("A list of today's upcoming appointments. Can be an empty string if there are none."),
  medications: z.string().describe("A list of current medications the patient is taking."),
});
export type DailyHealthBriefingInput = z.infer<typeof DailyHealthBriefingInputSchema>;


export const DailyHealthBriefingOutputSchema = z.object({
    greeting: z.string().describe("A warm, personalized greeting for the patient."),
    mainHighlight: z.string().describe("The single most important piece of information for the day (e.g., an appointment reminder or a positive encouragement)."),
    healthTip: z.string().describe("A simple, actionable health tip for the day."),
});
export type DailyHealthBriefingOutput = z.infer<typeof DailyHealthBriefingOutputSchema>;
