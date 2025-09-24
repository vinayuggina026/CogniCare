'use client';

import Link from 'next/link';
import { useContext } from 'react';
import { ArrowRight, Languages } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { AssessmentContext } from '@/contexts/assessment-context';
import DashboardLayout from '@/components/dashboard-layout';
import { PageHeader, PageHeaderDescription, PageHeaderHeading } from '@/components/page-header';

export default function Home() {
  const { userName, setUserName, language, setLanguage } = useContext(AssessmentContext);

  return (
    <DashboardLayout>
      <div className="flex-1 space-y-4 p-4 sm:p-8 pt-6">
        <PageHeader>
          <PageHeaderHeading>Welcome to CogniAssist</PageHeaderHeading>
          <PageHeaderDescription>
            Your partner in early cognitive health assessment. Please enter the participant's name to begin.
          </PageHeaderDescription>
        </PageHeader>
        <div className="grid place-content-center pt-10">
          <Card className="w-full max-w-lg shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl font-headline">Get Started</CardTitle>
              <CardDescription>
                Enter the participant's details below and proceed to the cognitive tasks.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
              <div className="grid gap-2">
                <Label htmlFor="name">Participant's Name</Label>
                <Input
                  id="name"
                  placeholder="e.g., Jane Doe"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="text-base"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="language">Language</Label>
                <div className="relative">
                  <Languages className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Select value={language} onValueChange={setLanguage}>
                    <SelectTrigger className="pl-10">
                      <SelectValue placeholder="Select language..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en-US">English (US)</SelectItem>
                      <SelectItem value="es-ES">Español (España)</SelectItem>
                      <SelectItem value="fr-FR">Français</SelectItem>
                      <SelectItem value="de-DE">Deutsch</SelectItem>
                      <SelectItem value="hi-IN">हिन्दी</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button asChild className="w-full" size="lg" disabled={!userName}>
                <Link href="/tasks">
                  Start Assessment <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
