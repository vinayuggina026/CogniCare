'use server';

import { transcribeUserSpeech } from '@/ai/flows/transcribe-user-speech';
import { analyzeSpeechForCognitiveDecline } from '@/ai/flows/analyze-speech-for-cognitive-decline';
import { generateImage } from '@/ai/flows/generate-image-flow';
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
    for (let i = 0; i < 3; i++) {
        try {
            const result = await generateImage({
                prompt: 'A detailed and complex scene with multiple characters and objects, suitable for a cognitive memory test. The style should be a clear, realistic illustration. For example, a family in a kitchen, a scene at a park, or children playing.'
            });
            if (result.imageUrl) {
              return { 
                success: true, 
                data: { 
                    ...result,
                    alt: 'AI generated image for cognitive test',
                    imageHint: 'complex scene'
                } 
              };
            }
        } catch (error) {
            console.error(`Attempt ${i+1} to generate image failed:`, error);
        }
    }
    
    // Fallback to a random placeholder image if generation fails
    console.log('AI image generation failed after multiple attempts. Using a placeholder image.');
    const randomIndex = Math.floor(Math.random() * PlaceHolderImages.length);
    const fallbackImage = PlaceHolderImages[randomIndex];
    
    return { 
        success: true, 
        data: { 
            imageUrl: fallbackImage.imageUrl,
            alt: fallbackImage.description,
            imageHint: fallbackImage.imageHint
        } 
    };
}
