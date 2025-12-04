import { z } from 'zod';

export const ScheduleParserInputSchema = z.object({
  request: z.string().describe('The natural language schedule request. E.g., "Work 9am-5pm on weekdays, off on weekends."'),
});
export type ScheduleParserInput = z.infer<typeof ScheduleParserInputSchema>;

export const ScheduleParserOutputSchema = z.object({
  Mon: z.string().describe("The shift for Monday. Can be a time range (e.g., '9am-5pm') or 'OFF'."),
  Tue: z.string().describe("The shift for Tuesday. Can be a time range or 'OFF'."),
  Wed: z.string().describe("The shift for Wednesday. Can be a time range or 'OFF'."),
  Thu: z.string().describe("The shift for Thursday. Can be a time range or 'OFF'."),
  Fri: z.string().describe("The shift for Friday. Can be a time range or 'OFF'."),
  Sat: z.string().describe("The shift for Saturday. Can be a time range or 'OFF'."),
  Sun: z.string().describe("The shift for Sunday. Can be a time range or 'OFF'."),
});
export type ScheduleParserOutput = z.infer<typeof ScheduleParserOutputSchema>;
