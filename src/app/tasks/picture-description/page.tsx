'use client';

import { useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CheckCircle, Loader2, RefreshCw } from 'lucide-react';

import { analyzeAndTranscribeSpeech } from './actions';
import { AssessmentContext } from '@/contexts/assessment-context';
import AudioRecorder from '@/components/audio-recorder';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import DashboardLayout from '@/components/dashboard-layout';
import { PageHeader, PageHeaderDescription, PageHeaderHeading } from '@/components/page-header';
import { cn } from '@/lib/utils';
import { getTestImage } from './actions';
import { Skeleton } from '@/components/ui/skeleton';

export default function PictureDescriptionPage() {
  const [isTaskComplete, setIsTaskComplete] = useState(false);
  const [isPending, startTransition] = useState(false);
  const { setPictureTaskResult, userName, language, pictureTaskImage, setPictureTaskImage } = useContext(AssessmentContext);
  const [isImageLoading, setIsImageLoading] = useState(true);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    if (!userName) {
      router.push('/');
    }
  }, [userName, router]);

  const loadImage = async () => {
    setIsImageLoading(true);
    const result = await getTestImage();
    if (result.success && result.data) {
      setPictureTaskImage({
          imageUrl: result.data.imageUrl,
          alt: result.data.alt,
          imageHint: result.data.imageHint,
      });
    } else {
      toast({
        variant: 'destructive',
        title: 'Image Loading Failed',
        description: 'Could not load a test image. Please try again.',
      });
    }
    setIsImageLoading(false);
  }

  useEffect(() => {
    // Clear the previous image when the page is loaded and load a new one.
    if (!pictureTaskImage) {
      loadImage();
    } else {
      setIsImageLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pictureTaskImage]);

  const handleRecordingComplete = async (audioDataUri: string) => {
    startTransition(true);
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
    startTransition(false);
  };
  
  const handleReloadImage = () => {
    setPictureTaskImage(null);
    loadImage();
  };

  if (!userName) {
    return <DashboardLayout><div className="p-8">Loading...</div ></DashboardLayout>;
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
              <AudioRecorder onRecordingComplete={handleRecordingComplete} disabled={isPending || isImageLoading} />
            )}
             <Button asChild size="lg" className="w-full max-w-md" disabled={!isTaskComplete}>
                <Link href="/tasks/verbal-fluency">
                  Next Task <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
          </div>
          
          <div className="rounded-lg overflow-hidden border shadow-lg aspect-video flex items-center justify-center bg-muted relative">
            {isImageLoading ? (
              <Skeleton className="w-full h-full" />
            ) : (
              pictureTaskImage && (
                <Image
                  src={pictureTaskImage.imageUrl}
                  alt={pictureTaskImage.alt}
                  data-ai-hint={pictureTaskImage.imageHint}
                  width={800}
                  height={600}
                  className="object-cover w-full h-full"
                  priority
                />
              )
            )}
             <Button variant="outline" size="icon" className="absolute top-2 right-2 bg-background/70" onClick={handleReloadImage} disabled={isPending || isImageLoading}>
                <RefreshCw className={cn("h-4 w-4", (isPending || isImageLoading) && "animate-spin")} />
                <span className="sr-only">Load New Image</span>
             </Button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
