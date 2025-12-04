'use server';

/**
 * @fileOverview Provides AI-generated medical prescriptions.
 *
 * - generateSmartPrescription - A function that creates a prescription based on patient data.
 */

import { ai } from '@/ai/genkit';
import {
    SmartPrescriptionInputSchema,
    SmartPrescriptionOutputSchema,
    type SmartPrescriptionInput
} from '@/ai/schemas/smart-prescription';
export type { SmartPrescriptionInput, SmartPrescriptionOutput } from '@/ai/schemas/smart-prescription';

export async function generateSmartPrescription(input: SmartPrescriptionInput): Promise<SmartPrescriptionOutput> {
  return smartPrescriptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'smartPrescriptionPrompt',
  input: { schema: SmartPrescriptionInputSchema },
  output: { schema: SmartPrescriptionOutputSchema },
  prompt: `You are an AI medical assistant. Your task is to generate a medical prescription based on the provided details.
  The prescription must be safe, logical, and follow standard medical practices in India.

  Patient Details: {{{patientDetails}}}
  Symptoms: {{{symptoms}}}
  Diagnosis: {{{diagnosis}}}

  Based on this information, provide:
  1.  A list of medications including name, dosage, frequency, duration, and instructions.
  2.  A list of recommended diagnostic tests.
  3.  General advice for the patient to follow.

  Format the output as a valid JSON object conforming to the SmartPrescriptionOutputSchema.
  Do not include any medications that are not standard for the given diagnosis.
  Ensure the advice is practical and easy for a patient to understand.`,
});

const smartPrescriptionFlow = ai.defineFlow(
  {
    name: 'smartPrescriptionFlow',
    inputSchema: SmartPrescriptionInputSchema,
    outputSchema: SmartPrescriptionOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
