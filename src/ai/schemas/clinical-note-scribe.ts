import { z } from 'zod';

export const ClinicalNoteScribeInputSchema = z.object({
  transcript: z.string().describe("The raw, unstructured text from a doctor's voice dictation summarizing a patient consultation."),
});
export type ClinicalNoteScribeInput = z.infer<typeof ClinicalNoteScribeInputSchema>;

export const ClinicalNoteScribeOutputSchema = z.object({
  subjective: z.string().describe("The 'Subjective' part of the SOAP note: the patient's chief complaint and history of present illness."),
  objective: z.string().describe("The 'Objective' part of the SOAP note: the doctor's findings from the physical exam, vitals, and other measurable data."),
  assessment: z.string().describe("The 'Assessment' part of the SOAP note: the primary diagnosis and any differential diagnoses."),
  plan: z.string().describe("The 'Plan' part of the SOAP note: the treatment plan, including medications, procedures, patient education, and follow-up."),
});
export type ClinicalNoteScribeOutput = z.infer<typeof ClinicalNoteScribeOutputSchema>;
