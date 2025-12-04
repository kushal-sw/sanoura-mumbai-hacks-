'use server';
/**
 * @fileOverview An AI agent that transcribes and structures clinical notes from a doctor's dictation.
 *
 * - clinicalNoteScribe - A function that takes a raw transcript and structures it.
 * - ClinicalNoteScribeInput - The input type for the function.
 * - ClinicalNoteScribeOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {
    ClinicalNoteScribeInputSchema,
    ClinicalNoteScribeOutputSchema,
    type ClinicalNoteScribeInput,
    type ClinicalNoteScribeOutput,
} from '@/ai/schemas/clinical-note-scribe';

export async function clinicalNoteScribe(input: ClinicalNoteScribeInput): Promise<ClinicalNoteScribeOutput> {
  return clinicalNoteScribeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'clinicalNoteScribePrompt',
  input: {schema: ClinicalNoteScribeInputSchema},
  output: {schema: ClinicalNoteScribeOutputSchema},
  prompt: `You are an expert medical scribe AI. Your task is to take a raw, dictated transcript from a doctor and structure it into a formal clinical note using the SOAP (Subjective, Objective, Assessment, Plan) format.

- Subjective: The patient's reported symptoms and feelings.
- Objective: The doctor's direct observations, exam findings, and vital signs.
- Assessment: The diagnosis or differential diagnoses.
- Plan: The treatment plan, including medications, tests, and follow-up instructions.

Do not invent information. Accurately capture the details from the transcript and place them in the correct section.

Raw Transcript:
{{{transcript}}}
`,
});

const clinicalNoteScribeFlow = ai.defineFlow(
  {
    name: 'clinicalNoteScribeFlow',
    inputSchema: ClinicalNoteScribeInputSchema,
    outputSchema: ClinicalNoteScribeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
