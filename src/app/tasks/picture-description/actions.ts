'use server';

import { transcribeUserSpeech } from '@/ai/flows/transcribe-user-speech';
import { analyzeSpeechForCognitiveDecline } from '@/ai/flows/analyze-speech-for-cognitive-decline';
import { PlaceHolderImages } from '@/lib/placeholder-images';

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


export async function getTestImage() {
    const randomIndex = Math.floor(Math.random() * PlaceHolderImages.length);
    const image = PlaceHolderImages[randomIndex];
    
    return { 
        success: true, 
        data: { 
            imageUrl: image.imageUrl,
            alt: image.description,
            imageHint: image.imageHint
        } 
    };
}
