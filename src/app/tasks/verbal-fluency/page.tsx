'use client';

import { useContext, useState, useTransition, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, CheckCircle } from 'lucide-react';

import { analyzeAndTranscribeSpeech } from './actions';
import { AssessmentContext } from '@/contexts/assessment-context';
import AudioRecorder from '@/components/audio-recorder';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import DashboardLayout from '@/components/dashboard-layout';
import { PageHeader, PageHeaderDescription, PageHeaderHeading } from '@/components/page-header';

const RECORDING_DURATION = 60; // 60 seconds

export default function VerbalFluencyPage() {
  const [isComplete, setIsComplete] = useState(false);
  const [isPending, startTransition] = useTransition();
  const { setVerbalFluencyTaskResult, userName, language } = useContext(AssessmentContext);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    if (!userName) {
      router.push('/');
    }
  }, [userName, router]);

  const handleRecordingComplete = async (audioDataUri: string) => {
    startTransition(async () => {
      const result = await analyzeAndTranscribeSpeech({ audioDataUri, languageCode: language });
      if (result.success && result.data) {
        setVerbalFluencyTaskResult(result.data);
        setIsComplete(true);
        toast({
          title: 'Task Complete',
          description: 'Your responses have been analyzed successfully.',
        });
      } else {
        toast({
          variant: 'destructive',
          title: 'Analysis Failed',
          description: result.error || 'An unknown error occurred.',
        });
      }
    });
  };
  
  if (!userName) {
    return <DashboardLayout><div className="p-8">Loading...</div></DashboardLayout>;
  }

  return (
    <DashboardLayout>
      <div className="flex-1 space-y-6 p-4 sm:p-8 pt-6">
        <PageHeader>
          <PageHeaderHeading>Task 2: Verbal Fluency</PageHeaderHeading>
          <PageHeaderDescription>
            You will have one minute. When you are ready, press "Start Recording" and name as many <strong>animals</strong> as you can.
          </PageHeaderDescription>
        </PageHeader>

        <div className="flex flex-col items-center justify-center gap-6 pt-10">
          {isComplete ? (
            <Alert className="w-full max-w-md border-green-500 text-green-700 bg-green-50">
              <CheckCircle className="h-4 w-4 !text-green-700" />
              <AlertTitle className="text-green-800">Task Completed!</AlertTitle>
              <AlertDescription>
                You can now proceed to view your report.
              </AlertDescription>
            </Alert>
          ) : (
            <AudioRecorder
              onRecordingComplete={handleRecordingComplete}
              recordingTimeLimit={RECORDING_DURATION}
            />
          )}

          <Button asChild size="lg" className="w-full max-w-md" disabled={!isComplete}>
            <Link href="/tasks/memory-recall">
              Next Task <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
}
