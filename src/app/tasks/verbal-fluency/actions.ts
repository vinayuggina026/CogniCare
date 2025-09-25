'use server';

import { transcribeUserSpeech } from '@/ai/flows/transcribe-user-speech';
import { analyzeSpeechForCognitiveDecline } from '@/ai/flows/analyze-speech-for-cognitive-decline';

interface ActionInput {
  audioDataUri: string;
  languageCode: string;
}

export async function analyzeAndTranscribeSpeech(input: ActionInput) {
  try {
    const { transcription } = await transcribeUserSpeech({
      audioDataUri: input.audioDataUri,
      languageCode: input.languageCode,
    });

    if (!transcription) {
      return { success: false, error: 'Transcription failed. The audio might be silent.' };
    }

    const analysis = await analyzeSpeechForCognitiveDecline({
      transcribedSpeech: transcription,
      context: "The user was asked to name as many animals as possible in one minute."
    });

    return {
      success: true,
      data: {
        transcription,
        analysis,
      },
    };
  } catch (error) {
    console.error('Error in analyzeAndTranscribeSpeech:', error);
    return { success: false, error: 'An unexpected error occurred during analysis.' };
  }
}
