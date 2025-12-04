'use server';

/**
 * @fileOverview Provides a daily health briefing for doctors.
 *
 * - generateDoctorsDailyBriefing - A function that creates a briefing based on doctor's data.
 * - DoctorsDailyBriefingInput - The input type for the function.
 * - DoctorsDailyBriefingOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import {
    DoctorsDailyBriefingInputSchema,
    DoctorsDailyBriefingOutputSchema,
    type DoctorsDailyBriefingInput,
    type DoctorsDailyBriefingOutput,
} from '@/ai/schemas/doctors-daily-briefing';

export async function generateDoctorsDailyBriefing(input: DoctorsDailyBriefingInput): Promise<DoctorsDailyBriefingOutput> {
  return doctorsDailyBriefingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'doctorsDailyBriefingPrompt',
  input: { schema: DoctorsDailyBriefingInputSchema },
  output: { schema: DoctorsDailyBriefingOutputSchema },
  prompt: `You are a highly efficient AI assistant for a doctor named Dr. Sharma.
  Your task is to generate a concise, actionable daily briefing to help Dr. Sharma prioritize her day.

  Based on the data provided:
  1.  Identify and list up to 3 "Priority Patients". These are patients with new critical alerts or those who require immediate attention. For each, briefly state their name and the reason for the alert.
  2.  List up to 3 "Key Appointments" for the day. These could be complex cases, new patient consultations, or appointments to discuss critical results. For each, list the patient's name and the reason.
  3.  Provide one "Administrative Task" that needs attention, like an urgent report to sign or a follow-up call to make.

  At-Risk Patients Data: {{{atRiskPatients}}}
  Today's Appointments: {{{todaysAppointments}}}

  Keep the tone professional and to the point.
  `,
});

const doctorsDailyBriefingFlow = ai.defineFlow(
  {
    name: 'doctorsDailyBriefingFlow',
    inputSchema: DoctorsDailyBriefingInputSchema,
    outputSchema: DoctorsDailyBriefingOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
