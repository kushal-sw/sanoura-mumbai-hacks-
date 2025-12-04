
import { z } from 'zod';

export const AdminsDailyBriefingInputSchema = z.object({
  operationalData: z.string().describe("A summary of current operational data like bed occupancy, inventory levels, and staff status."),
  todaysEvents: z.string().describe("A list of key scheduled events like VIP visits or major surgeries."),
  pendingTasks: z.string().describe("A list of pending administrative tasks."),
});
export type AdminsDailyBriefingInput = z.infer<typeof AdminsDailyBriefingInputSchema>;


export const AdminsDailyBriefingOutputSchema = z.object({
    operationalAlerts: z.array(z.string()).describe('A list of up to 2 most critical operational alerts (e.g., "ICU at 95% capacity", "Low Stock: Surgical Gloves").'),
    keyEvents: z.array(z.string()).describe('A list of up to 2 key events for the day (e.g., "Major organ transplant surgery at 2 PM", "Health ministry inspection at 11 AM").'),
    priorityTask: z.string().describe("The single most high-priority administrative task (e.g., 'Approve pending staff leave requests')."),
    taskBadge: z.string().optional().describe("An optional badge for the task, e.g., '3 pending'."),
});
export type AdminsDailyBriefingOutput = z.infer<typeof AdminsDailyBriefingOutputSchema>;
