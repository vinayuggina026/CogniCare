'use server';

/**
 * @fileOverview Analyzes transcribed speech for indicators of cognitive decline.
 *
 * - analyzeSpeechForCognitiveDecline - A function that analyzes speech and returns a cognitive decline assessment.
 * - AnalyzeSpeechInput - The input type for the analyzeSpeechForCognitiveDecline function.
 * - AnalyzeSpeechOutput - The return type for the analyzeSpeechForCognitiveDecline function.
 */

import {ai, aiLite} from '@/ai/genkit';
import {z} from 'genkit';
import {withModelFallback} from '@/ai/utils/fallback-model';

const AnalyzeSpeechInputSchema = z.object({
  transcribedSpeech: z
    .string()
    .describe('The transcribed speech of the user.'),
  context: z.string().describe('The context of what the user was asked to describe.')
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

  The user was shown an image and asked to describe it. The context of the image is:
  "{{context}}"

  Analyze the following transcribed speech. Evaluate it for:
  1.  **Relevance:** Does the speech describe the image context? If the speech is blank, irrelevant, or extremely minimal, this is a strong indicator of cognitive issues.
  2.  **Cognitive Indicators:** Look for hesitations, word-finding difficulties, grammatical errors, and semantic anomalies.

  Based on your complete analysis, provide an overall risk assessment (Low, Medium, or High).
  - If the speech is irrelevant or empty, the risk should be Medium or High.
  - If the speech is relevant but shows other difficulties (hesitations, etc.), adjust the risk accordingly.
  - If the speech is relevant, detailed, and fluent, the risk is likely Low.

  Transcribed Speech: {{{transcribedSpeech}}}

  Format your response as a valid JSON object.`,
});

const promptLite = aiLite.definePrompt({
  name: 'analyzeSpeechPromptLite',
  input: {schema: AnalyzeSpeechInputSchema},
  output: {schema: AnalyzeSpeechOutputSchema},
  prompt: `You are an AI expert in analyzing speech for indicators of cognitive decline.

  The user was shown an image and asked to describe it. The context of the image is:
  "{{context}}"

  Analyze the following transcribed speech. Evaluate it for:
  1.  **Relevance:** Does the speech describe the image context? If the speech is blank, irrelevant, or extremely minimal, this is a strong indicator of cognitive issues.
  2.  **Cognitive Indicators:** Look for hesitations, word-finding difficulties, grammatical errors, and semantic anomalies.

  Based on your complete analysis, provide an overall risk assessment (Low, Medium, or High).
  - If the speech is irrelevant or empty, the risk should be Medium or High.
  - If the speech is relevant but shows other difficulties (hesitations, etc.), adjust the risk accordingly.
  - If the speech is relevant, detailed, and fluent, the risk is likely Low.

  Transcribed Speech: {{{transcribedSpeech}}}

  Format your response as a valid JSON object.`,
});

const analyzeSpeechFlow = ai.defineFlow(
  {
    name: 'analyzeSpeechFlow',
    inputSchema: AnalyzeSpeechInputSchema,
    outputSchema: AnalyzeSpeechOutputSchema,
  },
  async input => {
    const {output} = await withModelFallback(
      async () => prompt(input),
      async () => promptLite(input),
      'Speech analysis for cognitive decline'
    );
    return output!;
  }
);
