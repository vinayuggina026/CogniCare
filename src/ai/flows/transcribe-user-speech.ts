// This is a server-side file.
'use server';

/**
 * @fileOverview Transcribes user speech from vernacular languages into text.
 *
 * - transcribeUserSpeech - A function that transcribes audio data to text.
 * - TranscribeUserSpeechInput - The input type for the transcribeUserSpeech function.
 * - TranscribeUserSpeechOutput - The return type for the transcribeUserSpeech function.
 */

import {ai, aiLite} from '@/ai/genkit';
import {z} from 'genkit';
import {withModelFallback} from '@/ai/utils/fallback-model';

const TranscribeUserSpeechInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "Audio data URI of the user's speech, must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  languageCode: z.string().optional().describe('The language code of the audio, e.g., en-US, es-ES. If not provided, the model will attempt to detect the language.'),
});
export type TranscribeUserSpeechInput = z.infer<typeof TranscribeUserSpeechInputSchema>;

const TranscribeUserSpeechOutputSchema = z.object({
  transcription: z.string().describe('The transcribed text from the audio.'),
});
export type TranscribeUserSpeechOutput = z.infer<typeof TranscribeUserSpeechOutputSchema>;

export async function transcribeUserSpeech(input: TranscribeUserSpeechInput): Promise<TranscribeUserSpeechOutput> {
  return transcribeUserSpeechFlow(input);
}

const transcribeUserSpeechPrompt = ai.definePrompt({
  name: 'transcribeUserSpeechPrompt',
  input: {schema: TranscribeUserSpeechInputSchema},
  output: {schema: TranscribeUserSpeechOutputSchema},
  prompt: `Transcribe the following audio to text:

Audio: {{media url=audioDataUri}}

{% if languageCode %}Language Code: {{{languageCode}}}{% endif %}

Transcription:`,
});

const transcribeUserSpeechPromptLite = aiLite.definePrompt({
  name: 'transcribeUserSpeechPromptLite',
  input: {schema: TranscribeUserSpeechInputSchema},
  output: {schema: TranscribeUserSpeechOutputSchema},
  prompt: `Transcribe the following audio to text:

Audio: {{media url=audioDataUri}}

{% if languageCode %}Language Code: {{{languageCode}}}{% endif %}

Transcription:`,
});

const transcribeUserSpeechFlow = ai.defineFlow(
  {
    name: 'transcribeUserSpeechFlow',
    inputSchema: TranscribeUserSpeechInputSchema,
    outputSchema: TranscribeUserSpeechOutputSchema,
  },
  async input => {
    const {output} = await withModelFallback(
      async () => transcribeUserSpeechPrompt(input),
      async () => transcribeUserSpeechPromptLite(input),
      'Speech transcription'
    );
    return output!;
  }
);
