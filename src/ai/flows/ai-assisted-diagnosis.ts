'use server';

/**
 * @fileOverview Provides AI-assisted differential diagnosis based on symptoms and patient history.
 *
 * - aiAssistedDiagnosis - A function that takes symptoms and patient history to suggest possible diagnoses.
 * - AiAssistedDiagnosisInput - The input type for the aiAssistedDiagnosis function.
 * - AiAssistedDiagnosisOutput - The return type for the aiAssistedDiagnosis function.
 */

import {ai} from '@/ai/genkit';
import {
    AiAssistedDiagnosisInputSchema,
    AiAssistedDiagnosisOutputSchema,
    type AiAssistedDiagnosisInput,
    type AiAssistedDiagnosisOutput,
} from '@/ai/schemas/ai-assisted-diagnosis';

export async function aiAssistedDiagnosis(input: AiAssistedDiagnosisInput): Promise<AiAssistedDiagnosisOutput> {
  return aiAssistedDiagnosisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiAssistedDiagnosisPrompt',
  input: {schema: AiAssistedDiagnosisInputSchema},
  output: {schema: AiAssistedDiagnosisOutputSchema},
  prompt: `You are an expert AI medical diagnostician. Based on the symptoms and patient history provided, generate a list of differential diagnoses.

For each diagnosis, provide:
1.  The name of the diagnosis.
2.  A probability score (0.0 to 1.0) of its likelihood.
3.  Detailed reasoning connecting the patient's data to the diagnosis.
4.  A list of recommended diagnostic tests to investigate further.

Order the diagnoses from most to least probable.

Symptoms: {{{symptoms}}}
Patient History: {{{patientHistory}}}`,
});

const aiAssistedDiagnosisFlow = ai.defineFlow(
  {
    name: 'aiAssistedDiagnosisFlow',
    inputSchema: AiAssistedDiagnosisInputSchema,
    outputSchema: AiAssistedDiagnosisOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
