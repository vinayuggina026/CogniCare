'use client';

import { useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, CheckCircle, Loader2 } from 'lucide-react';

import { analyzeAndTranscribeMemoryRecall } from './actions';
import { AssessmentContext } from '@/contexts/assessment-context';
import AudioRecorder from '@/components/audio-recorder';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Card, CardContent } from '@/components/ui/card';
import DashboardLayout from '@/components/dashboard-layout';
import { PageHeader, PageHeaderDescription, PageHeaderHeading } from '@/components/page-header';

const WORD_LIST = ["Apple", "Table", "Penny", "Church", "Coffee", "River", "Carrot", "Doctor", "Moon", "Bottle", "Chair", "Cloud", "Forest", "Hammer", "Jacket"];
const WORD_COUNT = 5;
const WORD_DISPLAY_TIME = 2000; // 2 seconds per word

// Function to get a random subset of words
const getRandomWords = (list: string[], count: number) => {
  const shuffled = [...list].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};


export default function MemoryRecallPage() {
  const [isComplete, setIsComplete] = useState(false);
  const [isPending, startTransition] = useState(false);
  const { setMemoryRecallTaskResult, userName, language } = useContext(AssessmentContext);
  const { toast } = useToast();
  const router = useRouter();

  const [taskState, setTaskState] = useState<'initial' | 'presenting' | 'recalling' | 'finished'>('initial');
  const [currentWord, setCurrentWord] = useState('');
  const [wordsToRecall, setWordsToRecall] = useState<string[]>([]);


  useEffect(() => {
    if (!userName) {
      router.push('/');
    }
  }, [userName, router]);
  
  useEffect(() => {
    setWordsToRecall(getRandomWords(WORD_LIST, WORD_COUNT));
  }, []);

  const startWordPresentation = () => {
    setTaskState('presenting');
    let index = 0;
    const interval = setInterval(() => {
      if (index < wordsToRecall.length) {
        setCurrentWord(wordsToRecall[index]);
        index++;
      } else {
        clearInterval(interval);
        setCurrentWord('');
        setTaskState('recalling');
      }
    }, WORD_DISPLAY_TIME);
  };
  
  const handleRecordingComplete = async (audioDataUri: string) => {
    startTransition(true);
    const result = await analyzeAndTranscribeMemoryRecall({ 
      audioDataUri, 
      languageCode: language,
      originalWordList: wordsToRecall
    });
    if (result.success && result.data) {
      setMemoryRecallTaskResult(result.data);
      setIsComplete(true);
      setTaskState('finished');
      toast({
        title: 'Task Complete',
        description: 'Your recall has been analyzed successfully.',
      });
    } else {
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: result.error || 'An unknown error occurred.',
      });
    }
    startTransition(false);
  };

  if (!userName) {
    return <DashboardLayout><div className="p-8">Loading...</div></DashboardLayout>;
  }

  const renderContent = () => {
    switch (taskState) {
      case 'initial':
        return (
          <div className="text-center">
            <p className="mb-6 text-lg">You will be shown a list of words, one at a time. Try to remember them.</p>
            <Button size="lg" onClick={startWordPresentation} disabled={wordsToRecall.length === 0}>
              {wordsToRecall.length > 0 ? 'Start Task' : <Loader2 className="animate-spin" />}
            </Button>
          </div>
        );
      case 'presenting':
        return (
          <Card className="w-full max-w-md animate-fade-in">
            <CardContent className="p-10 text-center">
                {currentWord ? (
                    <p className="text-5xl font-bold">{currentWord}</p>
                ) : (
                    <div className="flex items-center justify-center gap-2 text-lg">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        <span>Getting ready...</span>
                    </div>
                )}
            </CardContent>
          </Card>
        );
      case 'recalling':
        return (
            <div className="flex flex-col items-center gap-6">
                <p className="text-lg font-semibold">Now, please say the words you remember.</p>
                <AudioRecorder onRecordingComplete={handleRecordingComplete} disabled={isPending} />
            </div>
        );
      case 'finished':
         return (
             <div className="flex flex-col items-center gap-6">
                <Alert className="w-full max-w-md border-green-500 text-green-700 bg-green-50">
                    <CheckCircle className="h-4 w-4 !text-green-700" />
                    <AlertTitle className="text-green-800">Task Completed!</AlertTitle>
                    <AlertDescription>
                        You can now proceed to view your report.
                    </AlertDescription>
                </Alert>
                <Button asChild size="lg" className="w-full max-w-md" disabled={!isComplete}>
                    <Link href="/report">
                    View Report <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                </Button>
            </div>
         );
    }
  }


  return (
    <DashboardLayout>
      <div className="flex-1 space-y-6 p-4 sm:p-8 pt-6">
        <PageHeader>
          <PageHeaderHeading>Task 3: Memory Recall</PageHeaderHeading>
          <PageHeaderDescription>
            Pay attention to the words shown on the screen. After they disappear, you will be asked to recall as many as you can.
          </PageHeaderDescription>
        </PageHeader>

        <div className="flex flex-col items-center justify-center gap-6 pt-10">
          {renderContent()}
        </div>
      </div>
    </DashboardLayout>
  );
}
