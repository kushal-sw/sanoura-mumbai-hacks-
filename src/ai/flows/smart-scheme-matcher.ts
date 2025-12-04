'use server';

/**
 * @fileOverview An AI agent that matches patients with eligible government healthcare schemes.
 *
 * - smartSchemeMatcher - A function that handles the scheme matching process.
 * - SmartSchemeMatcherInput - The input type for the smartSchemeMatcher function.
 * - SmartSchemeMatcherOutput - The return type for the smartSchemeMatcher function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SmartSchemeMatcherInputSchema = z.object({
  patientDetails: z
    .string()
    .describe('Details about the patient, including age, income, medical history, and location.'),
});
export type SmartSchemeMatcherInput = z.infer<typeof SmartSchemeMatcherInputSchema>;

const SmartSchemeMatcherOutputSchema = z.object({
  matchedSchemes: z
    .array(
      z.object({
        schemeName: z.string().describe('The name of the eligible healthcare scheme.'),
        coverageAmount: z
          .string()
          .describe('The coverage amount provided by the scheme (e.g., ₹5L).'),
        matchConfidence: z
          .number()
          .describe('A confidence score (0-100) indicating how well the scheme matches the patient.'),
        details: z.string().describe('Details about the scheme and how to apply.'),
      })
    )
    .describe('A list of government healthcare schemes that the patient is eligible for.'),
});
export type SmartSchemeMatcherOutput = z.infer<typeof SmartSchemeMatcherOutputSchema>;

export async function smartSchemeMatcher(input: SmartSchemeMatcherInput): Promise<SmartSchemeMatcherOutput> {
  return smartSchemeMatcherFlow(input);
}

const prompt = ai.definePrompt({
  name: 'smartSchemeMatcherPrompt',
  input: {schema: SmartSchemeMatcherInputSchema},
  output: {schema: SmartSchemeMatcherOutputSchema},
  prompt: `You are an AI assistant that helps patients find eligible government healthcare schemes in India.
  Given the following patient details, identify and list the schemes that the patient is most likely to be eligible for.
  Include the scheme name, coverage amount, a match confidence score (0-100), and details on how to apply for each scheme.

  Patient Details: {{{patientDetails}}}

  Present the matched schemes in a structured format that is easily readable and actionable for the patient.
  Make sure to include as many schemes as possible with confidence > 50%.
  `,
});

const smartSchemeMatcherFlow = ai.defineFlow(
  {
    name: 'smartSchemeMatcherFlow',
    inputSchema: SmartSchemeMatcherInputSchema,
    outputSchema: SmartSchemeMatcherOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
