'use server';

import { classifyDementiaRisk, type ClassifyDementiaRiskOutput } from '@/ai/flows/classify-dementia-risk';
import type { AnalyzeSpeechOutput } from '@/ai/flows/analyze-speech-for-cognitive-decline';

interface ActionInput {
  pictureAnalysis: AnalyzeSpeechOutput;
  verbalFluencyAnalysis: AnalyzeSpeechOutput;
  memoryRecallAnalysis: AnalyzeSpeechOutput;
}

export type Report = ClassifyDementiaRiskOutput;

export async function generateFullReport(input: ActionInput) {
  try {
    const speechAnalysisSummary = `Picture Description: ${input.pictureAnalysis.cognitiveDeclineIndicators}\nVerbal Fluency: ${input.verbalFluencyAnalysis.cognitiveDeclineIndicators}\nMemory Recall: ${input.memoryRecallAnalysis.cognitiveDeclineIndicators}`;
    
    const taskPerformanceSummary = `Picture Description Assessment: ${input.pictureAnalysis.assessment} risk.\nVerbal Fluency Assessment: ${input.verbalFluencyAnalysis.assessment} risk.\nMemory Recall Assessment: ${input.memoryRecallAnalysis.assessment} risk.`;

    const report = await classifyDementiaRisk({
      speechAnalysis: speechAnalysisSummary,
      taskPerformance: taskPerformanceSummary,
    });

    return {
      success: true,
      data: report,
    };
  } catch (error) {
    console.error('Error in generateFullReport:', error);
    return { success: false, error: 'An unexpected error occurred while generating the report.' };
  }
}
