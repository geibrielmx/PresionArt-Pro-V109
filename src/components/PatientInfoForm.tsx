
'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import type { PatientInfo } from '@/app/page';
import { useToast } from '@/hooks/use-toast';
import { UserCircleIcon, SaveIcon } from 'lucide-react';

interface PatientInfoFormProps {
  currentData: PatientInfo | null;
  onSave: (info: PatientInfo) => void;
}

const PatientInfoForm: React.FC<PatientInfoFormProps> = ({ currentData, onSave }) => {
  const [name, setName] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    if (currentData) {
      setName(currentData.name);
      setWeight(currentData.weight);
      setHeight(currentData.height);
    }
  }, [currentData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast({ title: 'Nombre Requerido', description: 'Por favor, introduce el nombre del paciente.', variant: 'destructive' });
      return;
    }
    // Basic validation for weight and height - can be enhanced
    if (weight && (isNaN(parseFloat(weight)) || parseFloat(weight) <= 0)) {
      toast({ title: 'Peso Inválido', description: 'El peso debe ser un número positivo.', variant: 'destructive' });
      return;
    }
    if (height && (isNaN(parseFloat(height)) || parseFloat(height) <= 0)) {
      toast({ title: 'Talla Inválida', description: 'La talla debe ser un número positivo.', variant: 'destructive' });
      return;
    }

    onSave({ name, weight, height });
    toast({
      title: 'Información Guardada',
      description: 'Los datos del paciente han sido actualizados.',
      className: 'bg-green-500 text-white',
    });
  };

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center text-xl">
          <UserCircleIcon className="mr-2 h-5 w-5 text-primary" />
          Información del Paciente
        </CardTitle>
        <CardDescription>Introduce o actualiza los datos del paciente.</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="patient-name">Nombre Completo</Label>
            <Input
              id="patient-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="ej., Juan Pérez"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="patient-weight">Peso (kg)</Label>
              <Input
                id="patient-weight"
                type="text" // Using text to allow decimals with comma or dot, parse carefully
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="ej., 70.5"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="patient-height">Talla (cm)</Label>
              <Input
                id="patient-height"
                type="text"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                placeholder="ej., 175"
              />
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" className="w-full bg-primary hover:bg-primary/90">
            <SaveIcon className="mr-2 h-4 w-4" />
            Guardar Información
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
};

export default PatientInfoForm;
