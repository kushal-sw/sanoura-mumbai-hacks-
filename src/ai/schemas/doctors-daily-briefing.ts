import { z } from 'zod';

export const DoctorsDailyBriefingInputSchema = z.object({
  atRiskPatients: z.string().describe("A summary of patients with recent critical alerts or deteriorating conditions."),
  todaysAppointments: z.string().describe("A list of today's upcoming appointments with patient names and reasons."),
});
export type DoctorsDailyBriefingInput = z.infer<typeof DoctorsDailyBriefingInputSchema>;


export const DoctorsDailyBriefingOutputSchema = z.object({
    priorityPatients: z.array(z.object({
        name: z.string().describe("Patient's name."),
        reason: z.string().describe("The reason they are a priority (e.g., 'New critical alert: High BP')."),
    })).describe('A list of the most critical patients needing attention.'),
    keyAppointments: z.array(z.object({
        name: z.string().describe("Patient's name for the key appointment."),
        reason: z.string().describe("The reason the appointment is key (e.g., 'Discuss MRI results')."),
    })).describe('A list of the most important appointments for the day.'),
    administrativeTask: z.string().describe("A single, high-priority administrative task for the doctor."),
});
export type DoctorsDailyBriefingOutput = z.infer<typeof DoctorsDailyBriefingOutputSchema>;
