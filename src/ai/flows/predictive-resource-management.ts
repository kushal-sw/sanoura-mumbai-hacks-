
'use server';
/**
 * @fileOverview This file implements the AI flow for predictive resource management in hospitals.
 *
 * - predictResourceNeeds - Predicts hospital resource needs and suggests automated supply orders.
 * - PredictResourceNeedsInput - The input type for the predictResourceNeeds function.
 * - PredictResourceNeedsOutput - The return type for the predictResourceNeeds function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictResourceNeedsInputSchema = z.object({
  currentStockLevels: z.record(z.number()).describe('A record of current stock levels for various supplies (e.g., {"Surgical gloves": 100, "Masks": 50}).'),
  patientLoadForecast: z.record(z.number()).describe('A record of predicted patient load for the next week (e.g., {"General": 50, "ICU": 20}).'),
  recentUsagePatterns: z.record(z.number()).describe('A record of recent resource usage patterns (e.g., {"Surgical gloves": 20, "Masks": 10}).'),
});
export type PredictResourceNeedsInput = z.infer<typeof PredictResourceNeedsInputSchema>;

const PredictResourceNeedsOutputSchema = z.object({
  recommendedOrders: z.array(z.object({
    name: z.string().describe('The name of the supply item.'),
    quantity: z.number().describe('The recommended quantity to order.'),
  })).describe('An array of recommended supply orders based on AI analysis.'),
  explanation: z.string().describe('A detailed explanation of the AI analysis and recommendations.'),
});
export type PredictResourceNeedsOutput = z.infer<typeof PredictResourceNeedsOutputSchema>;

export async function predictResourceNeeds(input: PredictResourceNeedsInput): Promise<PredictResourceNeedsOutput> {
  return predictResourceNeedsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'predictResourceNeedsPrompt',
  input: {schema: PredictResourceNeedsInputSchema},
  output: {schema: PredictResourceNeedsOutputSchema},
  prompt: `You are an AI assistant that helps hospital administrators predict resource needs and automate supply orders to prevent critical shortages.

  Analyze the following data to determine the recommended supply orders:

  Current Stock Levels: {{{currentStockLevels}}}
  Patient Load Forecast: {{{patientLoadForecast}}}
  Recent Usage Patterns: {{{recentUsagePatterns}}}

  Provide a detailed explanation of your analysis and recommendations.  Consider the following in your response:
  - Which supplies are running low based on current stock levels and recent usage patterns.
  - How the patient load forecast influences the demand for each supply.
  - Any additional factors that might impact supply needs (e.g., seasonal trends, upcoming events).

  Based on your analysis, provide an array of recommended supply orders in the 'recommendedOrders' field. Each object in the array should contain the 'name' of the supply and the 'quantity' to order. Only recommend orders for supplies listed in the input.
  `,
});

const predictResourceNeedsFlow = ai.defineFlow(
  {
    name: 'predictResourceNeedsFlow',
    inputSchema: PredictResourceNeedsInputSchema,
    outputSchema: PredictResourceNeedsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
