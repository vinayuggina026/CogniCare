'use client';

import { createContext, useState, ReactNode, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import type { AnalyzeSpeechOutput } from '@/ai/flows/analyze-speech-for-cognitive-decline';
import { AnalyzeMemoryRecallOutput } from '@/ai/flows/analyze-memory-recall';

export type PictureTaskResult = {
  transcription: string;
  analysis: AnalyzeSpeechOutput;
} | null;

export type VerbalFluencyTaskResult = {
  transcription: string;
  analysis: AnalyzeSpeechOutput;
} | null;

export type MemoryRecallTaskResult = AnalyzeMemoryRecallOutput | null;

interface AssessmentContextType {
  userName: string;
  setUserName: (name: string) => void;
  language: string;
  setLanguage: (lang: string) => void;
  pictureTaskResult: PictureTaskResult;
  setPictureTaskResult: (result: PictureTaskResult) => void;
  verbalFluencyTaskResult: VerbalFluencyTaskResult;
  setVerbalFluencyTaskResult: (result: VerbalFluencyTaskResult) => void;
  memoryRecallTaskResult: MemoryRecallTaskResult;
  setMemoryRecallTaskResult: (result: MemoryRecallTaskResult) => void;
  resetAssessment: () => void;
}

export const AssessmentContext = createContext<AssessmentContextType>({
  userName: '',
  setUserName: () => {},
  language: 'en-US',
  setLanguage: () => {},
  pictureTaskResult: null,
  setPictureTaskResult: () => {},
  verbalFluencyTaskResult: null,
  setVerbalFluencyTaskResult: () => {},
  memoryRecallTaskResult: null,
  setMemoryRecallTaskResult: () => {},
  resetAssessment: () => {},
});

export const AssessmentProvider = ({ children }: { children: ReactNode }) => {
  const [userName, setUserName] = useState('');
  const [language, setLanguage] = useState('en-US');
  const [pictureTaskResult, setPictureTaskResult] = useState<PictureTaskResult>(null);
  const [verbalFluencyTaskResult, setVerbalFluencyTaskResult] = useState<VerbalFluencyTaskResult>(null);
  const [memoryRecallTaskResult, setMemoryRecallTaskResult] = useState<MemoryRecallTaskResult>(null);
  const router = useRouter();
  
  const resetAssessment = useCallback(() => {
    setUserName('');
    setPictureTaskResult(null);
    setVerbalFluencyTaskResult(null);
    setMemoryRecallTaskResult(null);
    router.push('/');
  }, [router]);

  return (
    <AssessmentContext.Provider
      value={{
        userName,
        setUserName,
        language,
        setLanguage,
        pictureTaskResult,
        setPictureTaskResult,
        verbalFluencyTaskResult,
        setVerbalFluencyTaskResult,
        memoryRecallTaskResult,
        setMemoryRecallTaskResult,
        resetAssessment
      }}
    >
      {children}
    </AssessmentContext.Provider>
  );
};
