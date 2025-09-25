'use server';

import { transcribeUserSpeech } from '@/ai/flows/transcribe-user-speech';
import { analyzeSpeechForCognitiveDecline } from '@/ai/flows/analyze-speech-for-cognitive-decline';

interface ActionInput {
  audioDataUri: string;
  languageCode: string;
  imageDescription: string;
}

export async function analyzeAndTranscribeSpeech(input: ActionInput) {
  try {
    const { transcription } = await transcribeUserSpeech({
      audioDataUri: input.audioDataUri,
      languageCode: input.languageCode,
    });

    if (!transcription) {
      // If transcription is empty, we can still send it for analysis,
      // as the updated prompt handles empty speech as a high-risk indicator.
    }

    const analysis = await analyzeSpeechForCognitiveDecline({
      transcribedSpeech: transcription || '',
      context: input.imageDescription,
    });

    return {
      success: true,
      data: {
        transcription: transcription || '(No speech detected)',
        analysis,
      },
    };
  } catch (error) {
    console.error('Error in analyzeAndTranscribeSpeech:', error);
    return { success: false, error: 'An unexpected error occurred during analysis.' };
  }
}
