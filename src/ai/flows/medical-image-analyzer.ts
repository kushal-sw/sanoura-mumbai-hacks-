'use server';

/**
 * @fileOverview Provides AI-assisted medical image analysis.
 *
 * - medicalImageAnalyzer - A function that takes an image data URI and returns an analysis.
 * - MedicalImageAnalysisInput - The input type for the medicalImageAnalyzer function.
 * - MedicalImageAnalysisOutput - The return type for the medicalImageAnalyzer function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MedicalImageAnalysisInputSchema = z.object({
  imageDataUri: z
    .string()
    .describe(
      "A medical image (e.g., X-ray, MRI) as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type MedicalImageAnalysisInput = z.infer<typeof MedicalImageAnalysisInputSchema>;

const MedicalImageAnalysisOutputSchema = z.object({
  analysisSummary: z.string().describe('A high-level summary of the findings in the medical image.'),
  findings: z
    .array(z.object({
      finding: z.string().describe('A specific observation or anomaly detected in the image.'),
      location: z.string().describe('The area or region in the image where the finding is located.'),
      confidence: z.number().describe('The confidence score (0-1) for this specific finding.'),
    }))
    .describe('A detailed list of potential findings or anomalies.'),
});
export type MedicalImageAnalysisOutput = z.infer<typeof MedicalImageAnalysisOutputSchema>;

export async function medicalImageAnalyzer(input: MedicalImageAnalysisInput): Promise<MedicalImageAnalysisOutput> {
  return medicalImageAnalyzerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'medicalImageAnalyzerPrompt',
  input: {schema: MedicalImageAnalysisInputSchema},
  output: {schema: MedicalImageAnalysisOutputSchema},
  prompt: `You are a world-class AI radiologist. Analyze the provided medical image carefully.
  Provide a high-level summary of your analysis and a detailed list of specific findings, their locations, and your confidence level for each.
  Do not make up findings if the image is normal. If the image appears normal, state that in the summary.

Image: {{media url=imageDataUri}}`,
});

const medicalImageAnalyzerFlow = ai.defineFlow(
  {
    name: 'medicalImageAnalyzerFlow',
    inputSchema: MedicalImageAnalysisInputSchema,
    outputSchema: MedicalImageAnalysisOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
