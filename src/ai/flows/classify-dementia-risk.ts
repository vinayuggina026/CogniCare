// This is a server-side file
'use server';

/**
 * @fileOverview Classifies dementia risk based on AI analysis of speech and task performance.
 *
 * - classifyDementiaRisk - A function that classifies dementia risk as Low, Medium, or High.
 * - ClassifyDementiaRiskInput - The input type for the classifyDementiaRisk function.
 * - ClassifyDementiaRiskOutput - The return type for the classifyDementiaRisk function.
 */

import {ai, aiLite} from '@/ai/genkit';
import {z} from 'genkit';
import {withModelFallback} from '@/ai/utils/fallback-model';

const ClassifyDementiaRiskInputSchema = z.object({
  speechAnalysis: z
    .string()
    .describe('AI analysis of the patient’s speech patterns.'),
  taskPerformance: z
    .string()
    .describe('AI analysis of the patient’s task performance.'),
  additionalContext: z
    .string()
    .optional()
    .describe('Additional context or observations about the patient.'),
});
export type ClassifyDementiaRiskInput = z.infer<typeof ClassifyDementiaRiskInputSchema>;

const ClassifyDementiaRiskOutputSchema = z.object({
  riskLevel: z.enum(['Low', 'Medium', 'High']).describe('The classified dementia risk level.'),
  rationale: z.string().describe('The rationale for the risk level classification.'),
  suggestion: z.string().describe('Actionable suggestions for next steps based on the risk level.'),
});
export type ClassifyDementiaRiskOutput = z.infer<typeof ClassifyDementiaRiskOutputSchema>;

export async function classifyDementiaRisk(input: ClassifyDementiaRiskInput): Promise<ClassifyDementiaRiskOutput> {
  return classifyDementiaRiskFlow(input);
}

const prompt = ai.definePrompt({
  name: 'classifyDementiaRiskPrompt',
  input: {schema: ClassifyDementiaRiskInputSchema},
  output: {schema: ClassifyDementiaRiskOutputSchema},
  prompt: `You are a medical expert specializing in dementia risk assessment.

Based on the AI analysis of the patient’s speech patterns, task performance, and any additional context, classify the patient’s dementia risk as Low, Medium, or High.

Provide a rationale for your classification and an actionable suggestion for the user.

- For Low risk: Suggest that current cognitive health appears good and recommend maintaining a healthy lifestyle.
- For Medium risk: Suggest monitoring symptoms and retaking the assessment in 2-3 months. Advise consulting a doctor if symptoms worsen.
- For High risk: Strongly recommend consulting a healthcare professional for a comprehensive evaluation.

Speech Analysis: {{{speechAnalysis}}}
Task Performance: {{{taskPerformance}}}
Additional Context: {{{additionalContext}}}

Classification:`,
});

const promptLite = aiLite.definePrompt({
  name: 'classifyDementiaRiskPromptLite',
  input: {schema: ClassifyDementiaRiskInputSchema},
  output: {schema: ClassifyDementiaRiskOutputSchema},
  prompt: `You are a medical expert specializing in dementia risk assessment.

Based on the AI analysis of the patient's speech patterns, task performance, and any additional context, classify the patient's dementia risk as Low, Medium, or High.

Provide a rationale for your classification and an actionable suggestion for the user.

- For Low risk: Suggest that current cognitive health appears good and recommend maintaining a healthy lifestyle.
- For Medium risk: Suggest monitoring symptoms and retaking the assessment in 2-3 months. Advise consulting a doctor if symptoms worsen.
- For High risk: Strongly recommend consulting a healthcare professional for a comprehensive evaluation.

Speech Analysis: {{{speechAnalysis}}}
Task Performance: {{{taskPerformance}}}
Additional Context: {{{additionalContext}}}

Classification:`,
});

const classifyDementiaRiskFlow = ai.defineFlow(
  {
    name: 'classifyDementiaRiskFlow',
    inputSchema: ClassifyDementiaRiskInputSchema,
    outputSchema: ClassifyDementiaRiskOutputSchema,
  },
  async input => {
    const {output} = await withModelFallback(
      async () => prompt(input),
      async () => promptLite(input),
      'Dementia risk classification'
    );
    return output!;
  }
);
