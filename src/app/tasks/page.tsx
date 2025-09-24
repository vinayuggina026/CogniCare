'use client';
import Link from 'next/link';
import { useContext, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Image as ImageIcon, List, ArrowRight, BrainCircuit } from 'lucide-react';
import { AssessmentContext } from '@/contexts/assessment-context';
import DashboardLayout from '@/components/dashboard-layout';
import { PageHeader, PageHeaderDescription, PageHeaderHeading } from '@/components/page-header';

export default function TasksPage() {
  const { userName } = useContext(AssessmentContext);
  const router = useRouter();

  useEffect(() => {
    if (!userName) {
      router.push('/');
    }
  }, [userName, router]);
  
  const tasks = [
    {
      name: 'Picture Description',
      description: 'Describe what you see in the image.',
      icon: ImageIcon,
      link: '/tasks/picture-description',
    },
    {
      name: 'Verbal Fluency',
      description: 'List as many items from a category as you can.',
      icon: List,
      link: '/tasks/verbal-fluency',
    },
    {
      name: 'Memory Recall',
      description: 'Listen to a list of words and recall them.',
      icon: BrainCircuit,
      link: '/tasks/memory-recall',
    },
  ];

  if (!userName) {
    return (
        <DashboardLayout>
            <div className="flex-1 space-y-4 p-8 pt-6">
                <PageHeader>
                    <PageHeaderHeading>Loading...</PageHeaderHeading>
                </PageHeader>
            </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
        <div className="flex-1 space-y-4 p-4 sm:p-8 pt-6">
            <PageHeader>
                <PageHeaderHeading>Cognitive Tasks</PageHeaderHeading>
                <PageHeaderDescription>
                    Please complete the following tasks. Find a quiet place and follow the instructions for each task carefully.
                </PageHeaderDescription>
            </PageHeader>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 pt-4">
                {tasks.map((task) => (
                    <Card key={task.name} className="flex flex-col shadow-md hover:shadow-lg transition-shadow">
                        <CardHeader className="flex-row items-center gap-4">
                            <task.icon className="w-10 h-10 text-primary" />
                            <div>
                                <CardTitle className="font-headline">{task.name}</CardTitle>
                                <CardDescription>{task.description}</CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent className="flex-grow" />
                        <CardFooter>
                            <Button asChild className="w-full">
                                <Link href={task.link}>Start Task <ArrowRight className="ml-2 w-4 h-4" /></Link>
                            </Button>
                        </CardFooter>
                    </Card>
                ))}
            </div>
        </div>
    </DashboardLayout>
  );
}
