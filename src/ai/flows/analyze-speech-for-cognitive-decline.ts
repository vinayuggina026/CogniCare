'use server';

/**
 * @fileOverview Analyzes transcribed speech for indicators of cognitive decline.
 *
 * - analyzeSpeechForCognitiveDecline - A function that analyzes speech and returns a cognitive decline assessment.
 * - AnalyzeSpeechInput - The input type for the analyzeSpeechForCognitiveDecline function.
 * - AnalyzeSpeechOutput - The return type for the analyzeSpeechForCognitiveDecline function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeSpeechInputSchema = z.object({
  transcribedSpeech: z
    .string()
    .describe('The transcribed speech of the user.'),
});
export type AnalyzeSpeechInput = z.infer<typeof AnalyzeSpeechInputSchema>;

const AnalyzeSpeechOutputSchema = z.object({
  cognitiveDeclineIndicators: z
    .string()
    .describe(
      'A summary of indicators of cognitive decline found in the speech.'
    ),
  assessment: z.enum(['Low', 'Medium', 'High']).describe('Overall risk assessment of cognitive decline based on the analysis.'),
});
export type AnalyzeSpeechOutput = z.infer<typeof AnalyzeSpeechOutputSchema>;

export async function analyzeSpeechForCognitiveDecline(
  input: AnalyzeSpeechInput
): Promise<AnalyzeSpeechOutput> {
  return analyzeSpeechFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeSpeechPrompt',
  input: {schema: AnalyzeSpeechInputSchema},
  output: {schema: AnalyzeSpeechOutputSchema},
  prompt: `You are an AI expert in analyzing speech for indicators of cognitive decline.

  Analyze the following transcribed speech for indicators of cognitive decline, such as hesitations, word-finding difficulties, grammatical errors, and semantic anomalies. Based on your analysis, provide an overall risk assessment of cognitive decline as Low, Medium, or High.

  Transcribed Speech: {{{transcribedSpeech}}}

  Format your response as follows:
  Cognitive Decline Indicators: [summary of indicators]
  Assessment: [Low, Medium, or High]`,
});

const analyzeSpeechFlow = ai.defineFlow(
  {
    name: 'analyzeSpeechFlow',
    inputSchema: AnalyzeSpeechInputSchema,
    outputSchema: AnalyzeSpeechOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
