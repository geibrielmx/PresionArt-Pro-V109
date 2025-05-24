
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import type { PatientInfo } from '@/app/page';
import { useToast } from '@/hooks/use-toast';
import { UserCircleIcon, SaveIcon, UploadCloudIcon, Trash2Icon } from 'lucide-react';
import Image from 'next/image';

interface PatientInfoFormProps {
  currentData: PatientInfo | null;
  onSave: (info: PatientInfo) => void;
}

const PatientInfoForm: React.FC<PatientInfoFormProps> = ({ currentData, onSave }) => {
  const [name, setName] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [photoDataUri, setPhotoDataUri] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (currentData) {
      setName(currentData.name || '');
      setWeight(currentData.weight || '');
      setHeight(currentData.height || '');
      setPhotoDataUri(currentData.photoDataUri || null);
    } else {
      // Reset form if currentData is null (e.g., after clearing all data)
      setName('');
      setWeight('');
      setHeight('');
      setPhotoDataUri(null);
    }
  }, [currentData]);

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // Max 2MB
        toast({
          title: 'Archivo Demasiado Grande',
          description: 'Por favor, selecciona una imagen de menos de 2MB.',
          variant: 'destructive',
        });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoDataUri(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerPhotoUpload = () => {
    fileInputRef.current?.click();
  };

  const handleRemovePhoto = () => {
    setPhotoDataUri(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = ''; // Reset file input
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast({ title: 'Nombre Requerido', description: 'Por favor, introduce el nombre del paciente.', variant: 'destructive' });
      return;
    }
    const weightNum = parseFloat(weight.replace(',', '.'));
    if (weight && (isNaN(weightNum) || weightNum <= 0 || weightNum > 500)) {
      toast({ title: 'Peso Inválido', description: 'El peso debe ser un número positivo y realista (ej. 0-500 kg).', variant: 'destructive' });
      return;
    }
    const heightNum = parseFloat(height.replace(',', '.'));
    if (height && (isNaN(heightNum) || heightNum <= 0 || heightNum > 300)) {
      toast({ title: 'Talla Inválida', description: 'La talla debe ser un número positivo y realista (ej. 0-300 cm).', variant: 'destructive' });
      return;
    }

    onSave({ 
        name, 
        weight: weight ? String(weightNum) : '', 
        height: height ? String(heightNum) : '',
        photoDataUri: photoDataUri || undefined 
    });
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
        <CardDescription>Introduce o actualiza los datos y foto del paciente.</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="space-y-2 text-center">
            <Label>Foto del Paciente (Opcional)</Label>
            <div className="mt-1 flex justify-center items-center flex-col">
              <div className="w-32 h-32 rounded-full overflow-hidden bg-muted flex items-center justify-center mb-2 border border-border">
                {photoDataUri ? (
                  <Image src={photoDataUri} alt="Foto del paciente" width={128} height={128} className="object-cover w-full h-full" />
                ) : (
                  <UserCircleIcon className="w-20 h-20 text-gray-400" />
                  // Or use placeholder: <Image src="https://placehold.co/128x128.png" alt="Marcador de posición" data-ai-hint="profile avatar" width={128} height={128} className="object-cover" />
                )}
              </div>
              <input
                type="file"
                accept="image/png, image/jpeg, image/webp"
                ref={fileInputRef}
                onChange={handlePhotoChange}
                className="hidden"
              />
              <div className="flex space-x-2">
                <Button type="button" variant="outline" size="sm" onClick={triggerPhotoUpload}>
                  <UploadCloudIcon className="mr-2 h-4 w-4" />
                  {photoDataUri ? 'Cambiar' : 'Subir Foto'}
                </Button>
                {photoDataUri && (
                  <Button type="button" variant="ghost" size="sm" onClick={handleRemovePhoto} className="text-destructive hover:text-destructive">
                    <Trash2Icon className="mr-2 h-4 w-4" />
                    Eliminar
                  </Button>
                )}
              </div>
               <p className="text-xs text-muted-foreground mt-1">Máx. 2MB (PNG, JPG, WebP)</p>
            </div>
          </div>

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
                type="text" 
                value={weight}
                onChange={(e) => setWeight(e.target.value.replace(/[^0-9,.]/g, ''))}
                placeholder="ej., 70.5"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="patient-height">Talla (cm)</Label>
              <Input
                id="patient-height"
                type="text"
                value={height}
                onChange={(e) => setHeight(e.target.value.replace(/[^0-9,.]/g, ''))}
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

