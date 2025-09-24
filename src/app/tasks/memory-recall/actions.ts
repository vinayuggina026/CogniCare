'use server';

import { analyzeMemoryRecall } from '@/ai/flows/analyze-memory-recall';

interface ActionInput {
  audioDataUri: string;
  languageCode: string;
  originalWordList: string[];
}

export async function analyzeAndTranscribeMemoryRecall(input: ActionInput) {
  try {
    const result = await analyzeMemoryRecall({
      audioDataUri: input.audioDataUri,
      languageCode: input.languageCode,
      originalWordList: input.originalWordList,
    });
    
    if (!result.transcription) {
       return { success: false, error: 'Transcription failed. The audio might be silent.' };
    }

    return {
      success: true,
      data: {
        transcription: result.transcription,
        analysis: result.analysis,
      },
    };
  } catch (error) {
    console.error('Error in analyzeAndTranscribeMemoryRecall:', error);
    return { success: false, error: 'An unexpected error occurred during analysis.' };
  }
}
