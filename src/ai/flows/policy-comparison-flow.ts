'use server';
/**
 * @fileOverview An AI agent that compares the potential impact of two healthcare policies.
 *
 * - comparePolicyImpacts - A function that takes two policy descriptions and analyzes their impacts side-by-side.
 * - PolicyComparisonInput - The input type for the function.
 * - PolicyComparisonOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PolicyImpactSchema = z.object({
  predictedImpact: z.string().describe('A summary of the predicted qualitative impact of the policy (on costs, patient outcomes, accessibility).'),
  predictedBudgetImpact: z.string().describe("An estimated cost to implement the policy, formatted as a currency string (e.g., '₹1,200 Cr annually')."),
  estimatedBeneficiaryReach: z.string().describe("An estimate of how many citizens the policy is likely to affect (e.g., '5.5 Million people')."),
  implementationFeasibilityScore: z.number().min(0).max(10).describe('A score from 0 (very difficult) to 10 (very easy) indicating how feasible the policy is to implement based on logistical complexity.'),
  confidenceScore: z.number().describe('A confidence score (0-1) for the prediction.'),
  potentialRisks: z.array(z.string()).describe('A list of potential risks or unintended consequences.'),
  recommendations: z.array(z.string()).describe('A list of recommendations to improve the policy.'),
});

const PolicyComparisonInputSchema = z.object({
  policyA: z.string().describe('The first healthcare policy to analyze.'),
  policyB: z.string().describe('The second healthcare policy to analyze for comparison.'),
});
export type PolicyComparisonInput = z.infer<typeof PolicyComparisonInputSchema>;

const PolicyComparisonOutputSchema = z.object({
  comparisonSummary: z.string().describe('A high-level summary comparing the two policies, highlighting the key differences in impact, cost, and feasibility.'),
  policyAAnalysis: PolicyImpactSchema.describe('The detailed impact analysis for Policy A.'),
  policyBAnalysis: PolicyImpactSchema.describe('The detailed impact analysis for Policy B.'),
});
export type PolicyComparisonOutput = z.infer<typeof PolicyComparisonOutputSchema>;

export async function comparePolicyImpacts(input: PolicyComparisonInput): Promise<PolicyComparisonOutput> {
  return comparePolicyImpactsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'comparePolicyImpactsPrompt',
  input: {schema: PolicyComparisonInputSchema},
  output: {schema: PolicyComparisonOutputSchema},
  prompt: `You are an expert AI policy advisor for the Indian healthcare sector. Analyze and compare the following two proposed policies.

Policy A:
{{{policyA}}}

Policy B:
{{{policyB}}}

First, provide a "comparisonSummary" that concisely explains the fundamental differences between the two policies.

Then, for each policy (policyAAnalysis and policyBAnalysis), provide a detailed impact assessment including:
- A summary of the predicted qualitative impact (on costs, patient outcomes, accessibility).
- A predicted budget impact as a formatted string (e.g., "₹1,200 Cr annually").
- An estimated number of beneficiaries reached (e.g., "5.5 Million people").
- An implementation feasibility score from 0 (very difficult) to 10 (very easy).
- A confidence score for your predictions.
- A list of potential risks and unintended consequences.
- A list of actionable recommendations to mitigate risks and improve effectiveness.`,
});

const comparePolicyImpactsFlow = ai.defineFlow(
  {
    name: 'comparePolicyImpactsFlow',
    inputSchema: PolicyComparisonInputSchema,
    outputSchema: PolicyComparisonOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
