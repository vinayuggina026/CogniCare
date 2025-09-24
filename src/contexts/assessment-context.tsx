'use client';

import { createContext, useState, ReactNode } from 'react';
import type { AnalyzeSpeechOutput } from '@/ai/flows/analyze-speech-for-cognitive-decline';

export type TaskResult = {
  transcription: string;
  analysis: AnalyzeSpeechOutput;
} | null;

export interface PictureTaskImage {
  imageUrl: string;
  alt: string;
  imageHint?: string;
}

interface AssessmentContextType {
  userName: string;
  setUserName: (name: string) => void;
  language: string;
  setLanguage: (lang: string) => void;
  pictureTaskResult: TaskResult;
  setPictureTaskResult: (result: TaskResult) => void;
  verbalFluencyTaskResult: TaskResult;
  setVerbalFluencyTaskResult: (result: TaskResult) => void;
  memoryRecallTaskResult: TaskResult;
  setMemoryRecallTaskResult: (result: TaskResult) => void;
  pictureTaskImage: PictureTaskImage | null;
  setPictureTaskImage: (image: PictureTaskImage | null) => void;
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
  pictureTaskImage: null,
  setPictureTaskImage: () => {},
  resetAssessment: () => {},
});

export const AssessmentProvider = ({ children }: { children: ReactNode }) => {
  const [userName, setUserName] = useState('');
  const [language, setLanguage] = useState('en-US');
  const [pictureTaskResult, setPictureTaskResult] = useState<TaskResult>(null);
  const [verbalFluencyTaskResult, setVerbalFluencyTaskResult] = useState<TaskResult>(null);
  const [memoryRecallTaskResult, setMemoryRecallTaskResult] = useState<TaskResult>(null);
  const [pictureTaskImage, setPictureTaskImage] = useState<PictureTaskImage | null>(null);

  const resetAssessment = () => {
    setUserName('');
    setPictureTaskResult(null);
    setVerbalFluencyTaskResult(null);
    setMemoryRecallTaskResult(null);
    setPictureTaskImage(null);
  }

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
        pictureTaskImage,
        setPictureTaskImage,
        resetAssessment
      }}
    >
      {children}
    </AssessmentContext.Provider>
  );
};
