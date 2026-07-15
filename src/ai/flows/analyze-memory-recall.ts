'use server';

/**
 * @fileOverview Analyzes memory recall performance.
 *
 * - analyzeMemoryRecall - A function that analyzes recalled words against a provided list.
 * - AnalyzeMemoryRecallInput - The input type for the analyzeMemoryRecall function.
 * - AnalyzeMemoryRecallOutput - The return type for the analyzeMemoryRecall function.
 */

import {ai, aiLite} from '@/ai/genkit';
import {z} from 'genkit';
import { transcribeUserSpeech } from './transcribe-user-speech';
import {withModelFallback} from '@/ai/utils/fallback-model';

const AnalyzeMemoryRecallInputSchema = z.object({
  audioDataUri: z.string().describe("Audio data URI of the user's speech, must include a MIME type and use Base64 encoding."),
  languageCode: z.string(),
  originalWordList: z.array(z.string()).describe("The original list of words presented to the user."),
});

export type AnalyzeMemoryRecallInput = z.infer<typeof AnalyzeMemoryRecallInputSchema>;

const MemoryRecallAnalysisSchema = z.object({
  correctlyRecalled: z.array(z.string()).describe("Words from the original list that the user correctly recalled."),
  intrusions: z.array(z.string()).describe("Words the user said that were not on the original list."),
  repetitions: z.array(z.string()).describe("Words the user repeated."),
  cognitiveDeclineIndicators: z
    .string()
    .describe(
      'A summary of indicators of cognitive decline found in the speech, focusing on memory performance.'
    ),
  assessment: z.enum(['Low', 'Medium', 'High']).describe('Overall risk assessment of cognitive decline based on the memory recall performance.'),
});

const AnalyzeMemoryRecallOutputSchema = z.object({
  transcription: z.string(),
  analysis: MemoryRecallAnalysisSchema,
});

export type AnalyzeMemoryRecallOutput = z.infer<typeof AnalyzeMemoryRecallOutputSchema>;

export async function analyzeMemoryRecall(input: AnalyzeMemoryRecallInput): Promise<AnalyzeMemoryRecallOutput> {
  return analyzeMemoryRecallFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeMemoryRecallPrompt',
  input: {schema: z.object({
    transcribedSpeech: z.string(),
    originalWordList: z.array(z.string())
  })},
  output: {schema: MemoryRecallAnalysisSchema},
  prompt: `You are an AI expert in analyzing memory recall performance for signs of cognitive decline.

Analyze the following transcribed speech, where a user was asked to recall a specific list of words.

Original Word List: {{{json originalWordList}}}
Transcribed Speech: {{{transcribedSpeech}}}

Identify:
1.  Correctly recalled words from the original list.
2.  Intrusions: words spoken by the user that were NOT in the original list.
3.  Repetitions: any words the user repeated.
4.  Based on the recall performance (number of correct words, intrusions, repetitions) and any speech hesitations, provide a summary of cognitive decline indicators.
5.  Provide an overall assessment (Low, Medium, or High) for the risk of cognitive decline based on this task.`,
});

const promptLite = aiLite.definePrompt({
  name: 'analyzeMemoryRecallPromptLite',
  input: {schema: z.object({
    transcribedSpeech: z.string(),
    originalWordList: z.array(z.string())
  })},
  output: {schema: MemoryRecallAnalysisSchema},
  prompt: `You are an AI expert in analyzing memory recall performance for signs of cognitive decline.

Analyze the following transcribed speech, where a user was asked to recall a specific list of words.

Original Word List: {{{json originalWordList}}}
Transcribed Speech: {{{transcribedSpeech}}}

Identify:
1.  Correctly recalled words from the original list.
2.  Intrusions: words spoken by the user that were NOT in the original list.
3.  Repetitions: any words the user repeated.
4.  Based on the recall performance (number of correct words, intrusions, repetitions) and any speech hesitations, provide a summary of cognitive decline indicators.
5.  Provide an overall assessment (Low, Medium, or High) for the risk of cognitive decline based on this task.`,
});


const analyzeMemoryRecallFlow = ai.defineFlow(
  {
    name: 'analyzeMemoryRecallFlow',
    inputSchema: AnalyzeMemoryRecallInputSchema,
    outputSchema: AnalyzeMemoryRecallOutputSchema,
  },
  async (input) => {
    const { transcription } = await transcribeUserSpeech({
      audioDataUri: input.audioDataUri,
      languageCode: input.languageCode,
    });

    if (!transcription) {
      throw new Error("Transcription failed.");
    }

    const { output } = await withModelFallback(
      async () => prompt({
        transcribedSpeech: transcription,
        originalWordList: input.originalWordList
      }),
      async () => promptLite({
        transcribedSpeech: transcription,
        originalWordList: input.originalWordList
      }),
      'Memory recall analysis'
    );

    return {
      transcription,
      analysis: output!,
    };
  }
);
