'use server';
/**
 * @fileOverview Implements the AI-Powered Fraud Detection flow for the Sanaura platform.
 *
 * This file exports:
 * - `detectFraud`: A function to initiate fraud detection and provide actionable insights.
 * - `FraudDetectionInput`: The input type for the detectFraud function.
 * - `FraudDetectionOutput`: The return type for the detectFraud function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FraudDetectionInputSchema = z.object({
  transactionData: z.string().describe('JSON string containing transaction details.'),
  historicalData: z.string().describe('JSON string containing historical transaction data for comparison.'),
});
export type FraudDetectionInput = z.infer<typeof FraudDetectionInputSchema>;

const FraudDetectionOutputSchema = z.object({
  fraudDetected: z.boolean().describe('Indicates whether fraud is detected in the transaction.'),
  confidenceScore: z.number().describe('The confidence score (0-1) of the fraud detection.'),
  reason: z.string().describe('The reason for the fraud detection.'),
  suggestedAction: z.string().describe('Suggested action to take (e.g., block transaction, flag for investigation).'),
});
export type FraudDetectionOutput = z.infer<typeof FraudDetectionOutputSchema>;

export async function detectFraud(input: FraudDetectionInput): Promise<FraudDetectionOutput> {
  return detectFraudFlow(input);
}

const detectFraudPrompt = ai.definePrompt({
  name: 'detectFraudPrompt',
  input: {schema: FraudDetectionInputSchema},
  output: {schema: FraudDetectionOutputSchema},
  prompt: `You are an AI assistant specialized in detecting fraudulent activities in healthcare transactions.
  Analyze the provided transaction data and compare it with historical data to identify anomalies and patterns indicative of fraud.

  Transaction Data: {{{transactionData}}}
  Historical Data: {{{historicalData}}}

  Based on your analysis, determine if the transaction is fraudulent.
  Provide a confidence score (0-1) indicating the likelihood of fraud.
  Explain the reason for your determination and suggest an appropriate action.

  Ensure that the output is a valid JSON object conforming to the FraudDetectionOutputSchema.`,
});

const detectFraudFlow = ai.defineFlow(
  {
    name: 'detectFraudFlow',
    inputSchema: FraudDetectionInputSchema,
    outputSchema: FraudDetectionOutputSchema,
  },
  async input => {
    try {
      const {output} = await detectFraudPrompt(input);
      return output!;
    } catch (error) {
      console.error('Error in detectFraudFlow:', error);
      throw new Error('Fraud detection failed: ' + (error as any).message);
    }
  }
);
