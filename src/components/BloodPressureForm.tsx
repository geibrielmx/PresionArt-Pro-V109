
'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import type { BloodPressureReading } from '@/app/page'; // Ensure correct import path
import { useToast } from '@/hooks/use-toast';
import { PlusCircleIcon } from 'lucide-react';

interface BloodPressureFormProps {
  onAddReading: (reading: Omit<BloodPressureReading, 'id' | 'date'>) => void;
}

const BloodPressureForm: React.FC<BloodPressureFormProps> = ({ onAddReading }) => {
  const [systolic, setSystolic] = useState<string>('');
  const [diastolic, setDiastolic] = useState<string>('');
  const [pulse, setPulse] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const systolicNum = parseInt(systolic);
    const diastolicNum = parseInt(diastolic);
    const pulseNum = parseInt(pulse);

    if (isNaN(systolicNum) || systolicNum <= 30 || systolicNum >= 300) {
      toast({
        title: 'Invalid Systolic Value',
        description: 'Systolic pressure must be a number between 30 and 300.',
        variant: 'destructive',
      });
      return;
    }
    if (isNaN(diastolicNum) || diastolicNum <= 30 || diastolicNum >= 200) {
       toast({
        title: 'Invalid Diastolic Value',
        description: 'Diastolic pressure must be a number between 30 and 200.',
        variant: 'destructive',
      });
      return;
    }
    if (isNaN(pulseNum) || pulseNum <= 30 || pulseNum >= 250) {
      toast({
        title: 'Invalid Pulse Value',
        description: 'Pulse must be a number between 30 and 250.',
        variant: 'destructive',
      });
      return;
    }
    if (systolicNum <= diastolicNum) {
      toast({
        title: 'Logical Error',
        description: 'Systolic pressure should typically be higher than diastolic pressure.',
        variant: 'destructive',
      });
      return;
    }


    onAddReading({ systolic: systolicNum, diastolic: diastolicNum, pulse: pulseNum, notes });
    setSystolic('');
    setDiastolic('');
    setPulse('');
    setNotes('');
    toast({
      title: 'Reading Saved',
      description: 'Your blood pressure reading has been successfully recorded.',
      variant: 'default',
      className: 'bg-green-500 text-white',
    });
  };

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center text-xl">
          <PlusCircleIcon className="mr-2 h-5 w-5 text-primary" />
          Add New Reading
        </CardTitle>
        <CardDescription>Enter your latest blood pressure and pulse measurements.</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="systolic">Systolic (mmHg)</Label>
            <Input
              id="systolic"
              type="number"
              value={systolic}
              onChange={(e) => setSystolic(e.target.value)}
              placeholder="e.g., 120"
              required
              min="30"
              max="300"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="diastolic">Diastolic (mmHg)</Label>
            <Input
              id="diastolic"
              type="number"
              value={diastolic}
              onChange={(e) => setDiastolic(e.target.value)}
              placeholder="e.g., 80"
              required
              min="30"
              max="200"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pulse">Pulse (bpm)</Label>
            <Input
              id="pulse"
              type="number"
              value={pulse}
              onChange={(e) => setPulse(e.target.value)}
              placeholder="e.g., 70"
              required
              min="30"
              max="250"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., feeling stressed, after medication"
              rows={3}
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" className="w-full bg-primary hover:bg-primary/90">
            Save Reading
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
};

export default BloodPressureForm;
