import { z } from 'zod';

export const GovernmentDailyBriefingInputSchema = z.object({
  highRiskClaims: z.string().describe("A summary of the top 2-3 highest-risk claims needing review, including claim ID, hospital, and reason for the high risk."),
  policyUpdates: z.string().describe("Information on any recent policy analyses or upcoming compliance deadlines."),
  priorityTasks: z.string().describe("A list of urgent administrative or review tasks."),
});
export type GovernmentDailyBriefingInput = z.infer<typeof GovernmentDailyBriefingInputSchema>;


export const GovernmentDailyBriefingOutputSchema = z.object({
    greeting: z.string().describe("A professional morning greeting for the government officer."),
    fraudAlerts: z.array(z.object({
        text: z.string().describe("A concise summary of the high-risk claim or fraud pattern."),
        claimId: z.string().optional().describe("The specific claim ID, if applicable."),
    })).describe('A list of up to 2 most critical fraud or risk alerts.'),
    policyHighlights: z.array(z.string()).describe('A list of up to 2 key policy or compliance-related highlights for the day.'),
    priorityTask: z.object({
        text: z.string().describe("The single most high-priority task."),
        badge: z.string().optional().describe("An optional badge for the task, e.g., '3 pending'."),
        action: z.enum(['NavigateToClaims', 'NavigateToPolicy']).describe("The action to take when the task is clicked."),
    }),
});
export type GovernmentDailyBriefingOutput = z.infer<typeof GovernmentDailyBriefingOutputSchema>;
