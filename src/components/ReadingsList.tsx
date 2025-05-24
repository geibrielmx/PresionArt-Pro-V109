
'use client';

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import type { BloodPressureReading } from '@/app/page'; // Ensure correct import path
import { format } from 'date-fns';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Trash2Icon, ListChecksIcon, AlertTriangleIcon } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";

interface ReadingsListProps {
  readings: BloodPressureReading[];
  onDeleteReading: (id: string) => void;
}

const ReadingsList: React.FC<ReadingsListProps> = ({ readings, onDeleteReading }) => {

  const getStatusInfo = (systolic: number, diastolic: number): { text: string; colorClass: string; badgeVariant: "default" | "secondary" | "destructive" | "outline" } => {
    if (systolic < 90 || diastolic < 60) return { text: 'Low', colorClass: 'text-blue-600 dark:text-blue-400', badgeVariant: 'outline' };
    if (systolic < 120 && diastolic < 80) return { text: 'Normal', colorClass: 'text-green-600 dark:text-green-400', badgeVariant: 'default' }; // Assuming default is greenish
    if (systolic >= 120 && systolic <= 129 && diastolic < 80) return { text: 'Elevated', colorClass: 'text-yellow-600 dark:text-yellow-400', badgeVariant: 'secondary' };
    if ((systolic >= 130 && systolic <= 139) || (diastolic >= 80 && diastolic <= 89)) return { text: 'Hypertension Stage 1', colorClass: 'text-orange-600 dark:text-orange-400', badgeVariant: 'secondary' };
    if ((systolic >= 140 && systolic < 180) || (diastolic >= 90 && diastolic < 120)) return { text: 'Hypertension Stage 2', colorClass: 'text-red-600 dark:text-red-400', badgeVariant: 'destructive' };
    if (systolic >= 180 || diastolic >= 120) return { text: 'Hypertensive Crisis', colorClass: 'text-red-700 dark:text-red-500 font-bold', badgeVariant: 'destructive' };
    return { text: 'N/A', colorClass: 'text-muted-foreground', badgeVariant: 'outline' };
  };

  if (readings.length === 0) {
    return (
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center text-xl">
            <ListChecksIcon className="mr-2 h-5 w-5 text-primary" />
            Readings History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-10">No readings recorded yet. Add your first reading using the form.</p>
        </CardContent>
      </Card>
    );
  }
  
  const latestReading = readings[0];
  const latestStatus = getStatusInfo(latestReading.systolic, latestReading.diastolic);

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center text-xl">
          <ListChecksIcon className="mr-2 h-5 w-5 text-primary" />
          Readings History
        </CardTitle>
        {latestReading && (
             <CardDescription>
                Your latest reading on {format(new Date(latestReading.date), 'MMM dd, yyyy \'at\' p')} is <span className={`font-semibold ${latestStatus.colorClass}`}>{latestReading.systolic}/{latestReading.diastolic} mmHg</span> (Pulse: {latestReading.pulse} bpm). Status: <Badge variant={latestStatus.badgeVariant} className={latestStatus.colorClass}>{latestStatus.text}</Badge>.
                {(latestStatus.text === 'Hypertension Stage 2' || latestStatus.text === 'Hypertensive Crisis') && (
                    <span className="ml-2 text-destructive flex items-center"><AlertTriangleIcon className="h-4 w-4 mr-1"/> Seek medical advice if consistently high.</span>
                )}
            </CardDescription>
        )}
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] w-full pr-1">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[120px]">Date</TableHead>
                <TableHead className="w-[100px]">Time</TableHead>
                <TableHead className="text-right w-[80px]">Sys.</TableHead>
                <TableHead className="text-right w-[80px]">Dia.</TableHead>
                <TableHead className="text-right w-[80px]">Pulse</TableHead>
                <TableHead className="w-[150px]">Status</TableHead>
                <TableHead>Notes</TableHead>
                <TableHead className="text-right w-[80px]">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {readings.map((reading) => {
                const status = getStatusInfo(reading.systolic, reading.diastolic);
                return (
                  <TableRow key={reading.id}>
                    <TableCell>{format(new Date(reading.date), 'MMM dd, yy')}</TableCell>
                    <TableCell>{format(new Date(reading.date), 'p')}</TableCell>
                    <TableCell className={`text-right font-medium ${status.colorClass}`}>{reading.systolic}</TableCell>
                    <TableCell className={`text-right font-medium ${status.colorClass}`}>{reading.diastolic}</TableCell>
                    <TableCell className="text-right">{reading.pulse}</TableCell>
                    <TableCell>
                      <Badge variant={status.badgeVariant} className={`${status.colorClass} border-current`}>{status.text}</Badge>
                    </TableCell>
                    <TableCell className="max-w-[150px] text-xs truncate hover:whitespace-normal hover:overflow-visible" title={reading.notes}>{reading.notes || '—'}</TableCell>
                    <TableCell className="text-right">
                       <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive h-8 w-8">
                            <Trash2Icon className="h-4 w-4" />
                            <span className="sr-only">Delete</span>
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This action cannot be undone. This will permanently delete this blood pressure reading:
                              <br /><strong>{format(new Date(reading.date), 'MMM dd, yyyy \'at\' p')} - {reading.systolic}/{reading.diastolic} mmHg</strong>.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => onDeleteReading(reading.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Yes, delete it
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

export default ReadingsList;
