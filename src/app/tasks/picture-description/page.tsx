'use client';

import { useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CheckCircle } from 'lucide-react';

import { getTestImage } from './actions';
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
  const [isLoadingImage, setIsLoadingImage] = useState(true);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    if (!userName) {
      router.push('/');
    }
  }, [userName, router]);

  useEffect(() => {
    const loadImage = async () => {
      setIsLoadingImage(true);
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
      setIsLoadingImage(false);
    };
    
    // Only load a new image if one isn't already set in the context
    // This prevents the image changing on re-renders but allows a new one on a fresh task attempt
    if (!pictureTaskImage) {
        loadImage();
    } else {
        setIsLoadingImage(false);
    }
    
    // Clear image when component unmounts to ensure a new one is loaded next time
    return () => {
        setPictureTaskImage(null);
    }

  }, [setPictureTaskImage, toast]);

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
              <AudioRecorder onRecordingComplete={handleRecordingComplete} disabled={isPending || isLoadingImage || !pictureTaskImage} />
            )}
             <Button asChild size="lg" className="w-full max-w-md" disabled={!isTaskComplete}>
                <Link href="/tasks/verbal-fluency">
                  Next Task <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
          </div>
          
          <div className="rounded-lg overflow-hidden border shadow-lg aspect-video flex items-center justify-center bg-muted relative">
            {isLoadingImage || !pictureTaskImage ? (
               <Skeleton className="w-full h-full" />
            ) : (
              <Image
                src={pictureTaskImage.imageUrl}
                alt={pictureTaskImage.alt}
                data-ai-hint={pictureTaskImage.imageHint}
                fill
                className="object-cover"
                priority
              />
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
