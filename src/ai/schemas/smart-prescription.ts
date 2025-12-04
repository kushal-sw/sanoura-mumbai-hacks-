import { z } from 'zod';

export const SmartPrescriptionInputSchema = z.object({
  patientDetails: z.string().describe("Patient's basic details (e.g., '45-year-old male, non-smoker')."),
  symptoms: z.string().describe("A summary of the patient's symptoms."),
  diagnosis: z.string().describe("The doctor's provisional diagnosis."),
});
export type SmartPrescriptionInput = z.infer<typeof SmartPrescriptionInputSchema>;

export const SmartPrescriptionOutputSchema = z.object({
  medications: z.array(z.object({
    name: z.string().describe('Name of the medication.'),
    dosage: z.string().describe('The dosage of the medication (e.g., "500mg").'),
    frequency: z.string().describe('How often to take the medication (e.g., "Twice a day").'),
    duration: z.string().describe('How long to take the medication for (e.g., "7 days").'),
    instructions: z.string().describe('Additional instructions (e.g., "After meals").'),
  })).describe('A list of prescribed medications.'),
  diagnosticTests: z.array(z.string()).describe('A list of recommended diagnostic tests (e.g., "Complete Blood Count (CBC)").'),
  generalAdvice: z.array(z.string()).describe('A list of general health advice for the patient.'),
});
export type SmartPrescriptionOutput = z.infer<typeof SmartPrescriptionOutputSchema>;
