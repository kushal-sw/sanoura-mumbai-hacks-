import { z } from 'zod';

export const SymptomCheckerInputSchema = z.object({
  symptoms: z.string().describe("A detailed description of the patient's current symptoms from the patient's perspective."),
});
export type SymptomCheckerInput = z.infer<typeof SymptomCheckerInputSchema>;

export const SymptomCheckerOutputSchema = z.object({
  possibleConditions: z.array(z.object({
    condition: z.string().describe('The name of the possible medical condition.'),
    description: z.string().describe('A brief, simple explanation of the condition.'),
    severity: z.enum(['Mild', 'Moderate', 'See a doctor soon', 'Seek immediate attention']).describe('An assessment of the urgency required.'),
    suggestedActions: z.array(z.string()).describe('A list of suggested next steps, such as home remedies for mild conditions or advice to see a doctor for severe ones.'),
  })).describe('A list of possible conditions based on the symptoms.'),
  disclaimer: z.string().describe('A disclaimer stating that this is not a medical diagnosis.'),
});
export type SymptomCheckerOutput = z.infer<typeof SymptomCheckerOutputSchema>;
