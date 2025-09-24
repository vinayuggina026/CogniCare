'use client';

import { useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CheckCircle, Loader2 } from 'lucide-react';

import { analyzeAndTranscribeSpeech, getTestImage } from './actions';
import { AssessmentContext, type PictureTaskImage } from '@/contexts/assessment-context';
import AudioRecorder from '@/components/audio-recorder';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import DashboardLayout from '@/components/dashboard-layout';
import { PageHeader, PageHeaderDescription, PageHeaderHeading } from '@/components/page-header';
import { Skeleton } from '@/components/ui/skeleton';

export default function PictureDescriptionPage() {
  const [isTaskComplete, setIsTaskComplete] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const { setPictureTaskResult, userName, language, pictureTaskImage, setPictureTaskImage } = useContext(AssessmentContext);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    if (!userName) {
      router.push('/');
    }
  }, [userName, router]);

  useEffect(() => {
    const loadImage = async () => {
      if (!pictureTaskImage) {
        const result = await getTestImage();
        if (result.success && result.data) {
          setPictureTaskImage(result.data);
        } else {
          toast({
            variant: 'destructive',
            title: 'Image Loading Failed',
            description: 'Could not load a test image. Please try again.',
          });
        }
      }
    };

    loadImage();
  }, [pictureTaskImage, setPictureTaskImage, toast]);

  const handleRecordingComplete = async (audioDataUri: string) => {
    setIsPending(true);
    const result = await analyzeAndTranscribeSpeech({ audioDataUri, languageCode: language });
    if (result.success && result.data) {
      setPictureTaskResult(result.data);
      setIsTaskComplete(true);
      toast({
        title: 'Task Complete',
        description: 'Your description has been analyzed successfully.',
      });
    } else {
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: result.error || 'An unknown error occurred.',
      });
    }
    setIsPending(false);
  };

  if (!userName) {
    return <DashboardLayout><div className="p-8">Loading...</div></DashboardLayout>;
  }
  
  return (
    <DashboardLayout>
      <div className="flex-1 space-y-6 p-4 sm:p-8 pt-6">
        <PageHeader>
          <PageHeaderHeading>Task 1: Picture Description</PageHeaderHeading>
          <PageHeaderDescription>
            Look at the image carefully. When you are ready, press "Start Recording" and describe everything you see happening in the picture.
          </PageHeaderDescription>
        </PageHeader>

        <div className="grid gap-8 md:grid-cols-2">
          <div className="flex flex-col items-center justify-center gap-6">
            {isTaskComplete ? (
              <Alert className="border-green-500 text-green-700 bg-green-50">
                <CheckCircle className="h-4 w-4 !text-green-700" />
                <AlertTitle className="text-green-800">Task Completed!</AlertTitle>
                <AlertDescription>
                  You can now proceed to the next task.
                </AlertDescription>
              </Alert>
            ) : (
              <AudioRecorder onRecordingComplete={handleRecordingComplete} disabled={isPending || !pictureTaskImage} />
            )}
             <Button asChild size="lg" className="w-full max-w-md" disabled={!isTaskComplete}>
                <Link href="/tasks/verbal-fluency">
                  Next Task <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
          </div>
          
          <div className="rounded-lg overflow-hidden border shadow-lg aspect-video flex items-center justify-center bg-muted relative">
            {!pictureTaskImage ? (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Fetching image...</span>
              </div>
            ) : (
              <Image
                src={pictureTaskImage.imageUrl}
                alt={pictureTaskImage.alt}
                data-ai-hint={pictureTaskImage.imageHint}
                width={800}
                height={600}
                className="object-cover w-full h-full"
                priority
              />
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
