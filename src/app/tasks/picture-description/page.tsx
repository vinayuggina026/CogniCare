'use client';

import { useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CheckCircle } from 'lucide-react';

import { analyzeAndTranscribeSpeech } from './actions';
import { AssessmentContext } from '@/contexts/assessment-context';
import AudioRecorder from '@/components/audio-recorder';
import { PlaceHolderImages, type ImagePlaceholder } from '@/lib/placeholder-images';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import DashboardLayout from '@/components/dashboard-layout';
import { PageHeader, PageHeaderDescription, PageHeaderHeading } from '@/components/page-header';
import { Skeleton } from '@/components/ui/skeleton';

export default function PictureDescriptionPage() {
  const [isComplete, setIsComplete] = useState(false);
  const [isPending, startTransition] = useState(false);
  const [image, setImage] = useState<ImagePlaceholder | null>(null);
  const { setPictureTaskResult, userName, language } = useContext(AssessmentContext);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    if (!userName) {
      router.push('/');
    }
  }, [userName, router]);

  useEffect(() => {
    // Select a random image on the client side to avoid hydration mismatch
    const randomIndex = Math.floor(Math.random() * PlaceHolderImages.length);
    setImage(PlaceHolderImages[randomIndex]);
  }, []);

  const handleRecordingComplete = async (audioDataUri: string) => {
    startTransition(true);
    const result = await analyzeAndTranscribeSpeech({ audioDataUri, languageCode: language });
    if (result.success && result.data) {
      setPictureTaskResult(result.data);
      setIsComplete(true);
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
            {isComplete ? (
              <Alert className="border-green-500 text-green-700 bg-green-50">
                <CheckCircle className="h-4 w-4 !text-green-700" />
                <AlertTitle className="text-green-800">Task Completed!</AlertTitle>
                <AlertDescription>
                  You can now proceed to the next task.
                </AlertDescription>
              </Alert>
            ) : (
              <AudioRecorder onRecordingComplete={handleRecordingComplete} disabled={isPending} />
            )}
             <Button asChild size="lg" className="w-full max-w-md" disabled={!isComplete}>
                <Link href="/tasks/verbal-fluency">
                  Next Task <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
          </div>
          
          <div className="rounded-lg overflow-hidden border shadow-lg aspect-video">
            {image ? (
              <Image
                src={image.imageUrl}
                alt={image.description}
                width={800}
                height={600}
                className="object-cover w-full h-full"
                data-ai-hint={image.imageHint}
                priority
              />
            ) : (
              <Skeleton className="w-full h-full" />
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
