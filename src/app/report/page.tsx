
'use client';

import { useContext, useState, useTransition, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Brain, FileText, Bot, Sparkles, Printer, RefreshCw, MessageSquareQuote } from 'lucide-react';

import { generateFullReport, type Report } from './actions';
import { AssessmentContext } from '@/contexts/assessment-context';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import DashboardLayout from '@/components/dashboard-layout';
import { PageHeader, PageHeaderDescription, PageHeaderHeading } from '@/components/page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';

const RiskBadge = ({ level }: { level: 'Low' | 'Medium' | 'High' }) => {
  const variants = {
    Low: 'bg-green-100 text-green-800 border-green-200',
    Medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    High: 'bg-red-100 text-red-800 border-red-200',
  };
  return <Badge className={cn('text-base', variants[level])}>{level} Risk</Badge>;
};

export default function ReportPage() {
  const [report, setReport] = useState<Report | null>(null);
  const [isPending, startTransition] = useTransition();
  const { pictureTaskResult, verbalFluencyTaskResult, memoryRecallTaskResult, userName, resetAssessment } = useContext(AssessmentContext);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    if (!userName) {
      router.push('/');
    }
  }, [userName, router]);

  const handleGenerateReport = () => {
    if (!pictureTaskResult || !verbalFluencyTaskResult || !memoryRecallTaskResult) {
      toast({
        variant: 'destructive',
        title: 'Incomplete Tasks',
        description: 'Please complete all tasks before generating a report.',
      });
      router.push('/tasks');
      return;
    }

    startTransition(async () => {
      const result = await generateFullReport({
        pictureAnalysis: pictureTaskResult.analysis,
        verbalFluencyAnalysis: verbalFluencyTaskResult.analysis,
        memoryRecallAnalysis: memoryRecallTaskResult.analysis,
      });

      if (result.success && result.data) {
        setReport(result.data);
        toast({ title: 'Report Generated', description: 'Your cognitive assessment report is ready.' });
      } else {
        toast({ variant: 'destructive', title: 'Report Generation Failed', description: result.error });
      }
    });
  };

  const startNewAssessment = () => {
    resetAssessment();
    router.push('/');
  };

  if (!userName) {
    return <DashboardLayout><div className="p-8">Loading...</div></DashboardLayout>;
  }

  return (
    <DashboardLayout>
      <div className="flex-1 space-y-6 p-4 sm:p-8 pt-6">
        <PageHeader>
          <PageHeaderHeading>Assessment Report</PageHeaderHeading>
          <PageHeaderDescription>
            This report summarizes the cognitive assessment for <span className="font-bold text-primary">{userName}</span>.
          </PageHeaderDescription>
        </PageHeader>

        {!report && !isPending && (
          <div className="text-center pt-10">
            <Card className="max-w-xl mx-auto">
              <CardHeader>
                <CardTitle>Ready to view your report?</CardTitle>
                <CardDescription>Click the button below to generate the AI-powered analysis of the completed tasks.</CardDescription>
              </CardHeader>
              <CardContent>
                <Button size="lg" onClick={handleGenerateReport} disabled={!pictureTaskResult || !verbalFluencyTaskResult || !memoryRecallTaskResult}>
                  <Sparkles className="mr-2 h-5 w-5" />
                  Generate AI Report
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {(isPending) && (
           <Card className="w-full">
            <CardHeader><Skeleton className="h-8 w-3/4" /></CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </CardContent>
          </Card>
        )}

        {report && (
          <div className="space-y-6">
            <Card className="shadow-lg">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-2xl font-headline flex items-center gap-2"><Brain className="w-7 h-7" /> Overall Cognitive Risk</CardTitle>
                    <CardDescription>AI-powered dementia risk classification.</CardDescription>
                  </div>
                  <RiskBadge level={report.riskLevel} />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-lg">{report.rationale}</p>
                 <Alert>
                  <MessageSquareQuote className="h-4 w-4" />
                  <AlertTitle className="font-headline">Suggestion</AlertTitle>
                  <AlertDescription>
                    {report.suggestion}
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>

            <Accordion type="single" collapsible className="w-full space-y-4" defaultValue="item-1">
              <AccordionItem value="item-1" className="border rounded-lg bg-card">
                <AccordionTrigger className="p-4 font-headline text-lg">Picture Description Task Analysis</AccordionTrigger>
                <AccordionContent className="p-4 pt-0 space-y-4">
                  <Card>
                    <CardHeader><CardTitle className="text-base flex items-center gap-2"><FileText className="w-4 h-4"/>Transcription</CardTitle></CardHeader>
                    <CardContent><p className="italic">"{pictureTaskResult?.transcription}"</p></CardContent>
                  </Card>
                  <Card>
                    <CardHeader><CardTitle className="text-base flex items-center gap-2"><Bot className="w-4 h-4"/>AI Cognitive Indicators</CardTitle></CardHeader>
                    <CardContent>
                      <div>{pictureTaskResult?.analysis.cognitiveDeclineIndicators}</div>
                      <div className="mt-2 font-semibold">Assessment: <Badge variant="outline">{pictureTaskResult?.analysis.assessment} Risk</Badge></div>
                    </CardContent>
                  </Card>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2" className="border rounded-lg bg-card">
                <AccordionTrigger className="p-4 font-headline text-lg">Verbal Fluency Task Analysis</AccordionTrigger>
                <AccordionContent className="p-4 pt-0 space-y-4">
                  <Card>
                    <CardHeader><CardTitle className="text-base flex items-center gap-2"><FileText className="w-4 h-4"/>Transcription</CardTitle></CardHeader>
                    <CardContent><p className="italic">"{verbalFluencyTaskResult?.transcription}"</p></CardContent>
                  </Card>
                  <Card>
                    <CardHeader><CardTitle className="text-base flex items-center gap-2"><Bot className="w-4 h-4"/>AI Cognitive Indicators</CardTitle></CardHeader>
                    <CardContent>
                      <div>{verbalFluencyTaskResult?.analysis.cognitiveDeclineIndicators}</div>
                      <div className="mt-2 font-semibold">Assessment: <Badge variant="outline">{verbalFluencyTaskResult?.analysis.assessment} Risk</Badge></div>
                    </CardContent>
                  </Card>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-3" className="border rounded-lg bg-card">
                <AccordionTrigger className="p-4 font-headline text-lg">Memory Recall Task Analysis</AccordionTrigger>
                <AccordionContent className="p-4 pt-0 space-y-4">
                  <Card>
                    <CardHeader><CardTitle className="text-base flex items-center gap-2"><FileText className="w-4 h-4"/>Transcription</CardTitle></CardHeader>
                    <CardContent><p className="italic">"{memoryRecallTaskResult?.transcription}"</p></CardContent>
                  </Card>
                  <Card>
                    <CardHeader><CardTitle className="text-base flex items-center gap-2"><Bot className="w-4 h-4"/>AI Cognitive Indicators</CardTitle></CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <p>{memoryRecallTaskResult?.analysis.cognitiveDeclineIndicators}</p>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <p className="font-semibold">Correctly Recalled:</p>
                                <p>{memoryRecallTaskResult?.analysis.correctlyRecalled.join(', ') || 'None'}</p>
                            </div>
                            <div>
                                <p className="font-semibold">Intrusions (Incorrect words):</p>
                                <p>{memoryRecallTaskResult?.analysis.intrusions.join(', ') || 'None'}</p>
                            </div>
                             <div>
                                <p className="font-semibold">Repetitions:</p>
                                <p>{memoryRecallTaskResult?.analysis.repetitions.join(', ') || 'None'}</p>
                            </div>
                        </div>
                      </div>
                      <div className="mt-2 font-semibold">Assessment: <Badge variant="outline">{memoryRecallTaskResult?.analysis.assessment} Risk</Badge></div>
                    </CardContent>
                  </Card>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
            <div className="flex flex-col sm:flex-row gap-4 justify-end pt-4">
              <Button variant="outline" onClick={startNewAssessment}><RefreshCw className="mr-2 h-4 w-4"/>Start New Assessment</Button>
              <Button onClick={() => window.print()}><Printer className="mr-2 h-4 w-4"/>Print Report</Button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
