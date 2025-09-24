'use client';

import { useState, useRef, useEffect, type FC } from 'react';
import { Mic, MicOff, Square, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Card, CardContent } from './ui/card';

type Status = 'idle' | 'permission_denied' | 'recording' | 'processing' | 'finished';

interface AudioRecorderProps {
  onRecordingComplete: (audioDataUri: string) => Promise<void>;
  recordingTimeLimit?: number;
  disabled?: boolean;
}

const AudioRecorder: FC<AudioRecorderProps> = ({ onRecordingComplete, recordingTimeLimit, disabled = false }) => {
  const [status, setStatus] = useState<Status>('idle');
  const [timeLeft, setTimeLeft] = useState(recordingTimeLimit || 0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (status === 'recording' && recordingTimeLimit) {
      setTimeLeft(recordingTimeLimit);
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            stopRecording();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, [status, recordingTimeLimit]);

  const startRecording = async () => {
    setStatus('recording');
    audioChunksRef.current = [];
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      mediaRecorderRef.current.onstop = async () => {
        setStatus('processing');
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64data = reader.result as string;
          await onRecordingComplete(base64data);
          setStatus('finished');
        };
        stream.getTracks().forEach((track) => track.stop());
      };
      mediaRecorderRef.current.start();
    } catch (err) {
      console.error('Error accessing microphone:', err);
      setStatus('permission_denied');
      toast({
        variant: 'destructive',
        title: 'Microphone Access Denied',
        description: 'Please allow microphone access in your browser settings to proceed.',
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
  };

  const isRecordingDisabled = status === 'permission_denied' || status === 'processing' || status === 'finished' || disabled;

  return (
    <Card className="w-full max-w-md mx-auto shadow-md">
      <CardContent className="p-6 flex flex-col items-center justify-center gap-4">
        {status === 'recording' && (
          <div className="flex items-center gap-2 text-destructive font-semibold animate-pulse">
            <Mic className="h-5 w-5" />
            <span>Recording...</span>
          </div>
        )}
        {status === 'processing' && (
          <div className="flex items-center gap-2 text-primary">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Processing...</span>
          </div>
        )}
        {status === 'permission_denied' && (
          <div className="flex items-center gap-2 text-destructive">
            <AlertCircle className="h-5 w-5" />
            <span>Microphone access denied.</span>
          </div>
        )}
        
        {recordingTimeLimit && (status === 'recording' || status === 'processing') && (
          <div className="text-4xl font-mono font-bold text-center tabular-nums">
            {`0:${timeLeft.toString().padStart(2, '0')}`}
          </div>
        )}

        {status !== 'recording' ? (
          <Button
            size="lg"
            onClick={startRecording}
            disabled={isRecordingDisabled}
            className="w-full transition-all duration-300 ease-in-out"
          >
            <Mic className="mr-2 h-5 w-5" />
            Start Recording
          </Button>
        ) : (
          <Button
            size="lg"
            variant="destructive"
            onClick={stopRecording}
            className="w-full transition-all duration-300 ease-in-out"
          >
            <Square className="mr-2 h-5 w-5" />
            Stop Recording
          </Button>
        )}
      </CardContent>
    </Card>
  );
};

export default AudioRecorder;
