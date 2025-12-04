import { z } from 'zod';

export const AiAssistedDiagnosisInputSchema = z.object({
  symptoms: z.string().describe("A detailed description of the patient's current symptoms."),
  patientHistory: z.string().describe("A summary of the patient's relevant medical history, including chronic conditions, past surgeries, and allergies."),
});
export type AiAssistedDiagnosisInput = z.infer<typeof AiAssistedDiagnosisInputSchema>;

export const AiAssistedDiagnosisOutputSchema = z.object({
  diagnoses: z.array(z.object({
    diagnosis: z.string().describe('The name of the possible medical diagnosis.'),
    probability: z.number().describe('The AI-calculated probability (0.0 to 1.0) of this diagnosis being correct.'),
    reasoning: z.string().describe('A detailed explanation of why the AI suggests this diagnosis based on the provided symptoms and history.'),
    recommendedTests: z.array(z.string()).describe('A list of recommended diagnostic tests to confirm or rule out this diagnosis.'),
  })).describe('A list of possible diagnoses, ordered from most to least likely.'),
});
export type AiAssistedDiagnosisOutput = z.infer<typeof AiAssistedDiagnosisOutputSchema>;
