import { config } from 'dotenv';
config();

import '@/ai/flows/transcribe-user-speech.ts';
import '@/ai/flows/classify-dementia-risk.ts';
import '@/ai/flows/analyze-speech-for-cognitive-decline.ts';
import '@/ai/flows/analyze-memory-recall.ts';
import '@/ai/flows/generate-image-flow.ts';
