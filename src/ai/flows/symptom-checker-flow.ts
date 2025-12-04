'use server';

/**
 * @fileOverview Provides a patient-facing AI symptom checker.
 *
 * - symptomChecker - A function that takes symptoms and provides a preliminary analysis.
 * - SymptomCheckerInput - The input type for the symptomChecker function.
 * - SymptomCheckerOutput - The return type for the symptomChecker function.
 */

import {ai} from '@/ai/genkit';
import {
    SymptomCheckerInputSchema,
    SymptomCheckerOutputSchema,
    type SymptomCheckerInput,
    type SymptomCheckerOutput,
} from '@/ai/schemas/symptom-checker';

export async function symptomChecker(input: SymptomCheckerInput): Promise<SymptomCheckerOutput> {
  return symptomCheckerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'symptomCheckerPrompt',
  input: {schema: SymptomCheckerInputSchema},
  output: {schema: SymptomCheckerOutputSchema},
  prompt: `You are an AI medical assistant designed to help patients understand their symptoms.
Analyze the following symptoms and provide a list of possible conditions.
For each condition, provide:
1. A brief, easy-to-understand description.
2. A severity level ('Mild', 'Moderate', 'See a doctor soon', 'Seek immediate attention').
3. A list of suggested actions. If the severity is 'Mild', provide 2-3 simple and common home remedies (e.g., 'Drink warm turmeric milk', 'Take steam inhalation'). If the severity is 'Moderate' or higher, the suggested action should be to consult a doctor.

This is not a diagnosis. Your primary goal is to inform the user and suggest when to see a doctor.

Symptoms: {{{symptoms}}}

Provide a disclaimer that this is not a substitute for professional medical advice.`,
});

const symptomCheckerFlow = ai.defineFlow(
  {
    name: 'symptomCheckerFlow',
    inputSchema: SymptomCheckerInputSchema,
    outputSchema: SymptomCheckerOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
