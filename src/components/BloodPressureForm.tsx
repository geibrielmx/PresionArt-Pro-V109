
'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import type { BloodPressureReading } from '@/app/page';
import { useToast } from '@/hooks/use-toast';
import { PlusCircleIcon } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface BloodPressureFormProps {
  onAddReading: (reading: Omit<BloodPressureReading, 'id' | 'date'>) => void;
}

const BloodPressureForm: React.FC<BloodPressureFormProps> = ({ onAddReading }) => {
  const [systolic, setSystolic] = useState<string>('');
  const [diastolic, setDiastolic] = useState<string>('');
  const [pulse, setPulse] = useState<string>('');
  const [hand, setHand] = useState<'izquierda' | 'derecha' | 'no especificada'>('no especificada');
  const [notes, setNotes] = useState<string>('');
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const systolicNum = parseInt(systolic);
    const diastolicNum = parseInt(diastolic);
    const pulseNum = parseInt(pulse);

    if (isNaN(systolicNum) || systolicNum <= 30 || systolicNum >= 300) {
      toast({
        title: 'Valor Sistólico Inválido',
        description: 'La presión sistólica debe ser un número entre 30 y 300.',
        variant: 'destructive',
      });
      return;
    }
    if (isNaN(diastolicNum) || diastolicNum <= 30 || diastolicNum >= 200) {
       toast({
        title: 'Valor Diastólico Inválido',
        description: 'La presión diastólica debe ser un número entre 30 y 200.',
        variant: 'destructive',
      });
      return;
    }
    if (isNaN(pulseNum) || pulseNum <= 30 || pulseNum >= 250) {
      toast({
        title: 'Valor de Pulso Inválido',
        description: 'El pulso debe ser un número entre 30 y 250.',
        variant: 'destructive',
      });
      return;
    }
    if (systolicNum <= diastolicNum) {
      toast({
        title: 'Error Lógico',
        description: 'La presión sistólica normalmente debe ser más alta que la diastólica.',
        variant: 'destructive',
      });
      return;
    }
    if (hand === 'no especificada') {
      toast({
        title: 'Mano no especificada',
        description: 'Por favor, selecciona la mano utilizada para la medición.',
        variant: 'destructive',
      });
      return;
    }

    onAddReading({ systolic: systolicNum, diastolic: diastolicNum, pulse: pulseNum, hand, notes });
    setSystolic('');
    setDiastolic('');
    setPulse('');
    setHand('no especificada');
    setNotes('');
    toast({
      title: 'Lectura Guardada',
      description: 'Tu lectura de presión arterial ha sido registrada exitosamente.',
      variant: 'default',
      className: 'bg-green-500 text-white',
    });
  };

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center text-xl">
          <PlusCircleIcon className="mr-2 h-5 w-5 text-primary" />
          Añadir Nueva Lectura
        </CardTitle>
        <CardDescription>Introduce tus últimas mediciones de presión arterial y pulso.</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="systolic">Sistólica (mmHg)</Label>
            <Input
              id="systolic"
              type="number"
              value={systolic}
              onChange={(e) => setSystolic(e.target.value)}
              placeholder="ej., 120"
              required
              min="30"
              max="300"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="diastolic">Diastólica (mmHg)</Label>
            <Input
              id="diastolic"
              type="number"
              value={diastolic}
              onChange={(e) => setDiastolic(e.target.value)}
              placeholder="ej., 80"
              required
              min="30"
              max="200"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pulse">Pulso (lpm)</Label>
            <Input
              id="pulse"
              type="number"
              value={pulse}
              onChange={(e) => setPulse(e.target.value)}
              placeholder="ej., 70"
              required
              min="30"
              max="250"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Mano Utilizada</Label>
            <RadioGroup
              value={hand}
              onValueChange={(value: 'izquierda' | 'derecha' | 'no especificada') => setHand(value)}
              className="flex space-x-4 pt-1"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="izquierda" id="hand-left" />
                <Label htmlFor="hand-left">Izquierda</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="derecha" id="hand-right" />
                <Label htmlFor="hand-right">Derecha</Label>
              </div>
            </RadioGroup>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="notes">Notas (Opcional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="ej., sintiéndome estresado, después de la medicación"
              rows={3}
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" className="w-full bg-primary hover:bg-primary/90">
            Guardar Lectura
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
};

export default BloodPressureForm;
