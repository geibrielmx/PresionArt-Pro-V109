
'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { DownloadIcon, UploadIcon, Trash2Icon, DatabaseZapIcon, MessageSquareShareIcon, MailIcon } from 'lucide-react';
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
import { useToast } from '@/hooks/use-toast';
import type { PatientInfo, BloodPressureReading } from '@/app/page';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';


interface DataManagementControlsProps {
  onDownload: () => void;
  onUpload: () => void; 
  onClearAll: () => void;
  patientInfo: PatientInfo | null;
  readings: BloodPressureReading[];
}

const DataManagementControls: React.FC<DataManagementControlsProps> = ({ 
  onDownload, 
  onUpload, 
  onClearAll,
  patientInfo,
  readings 
}) => {
  const { toast } = useToast();

  const handleClearConfirm = () => {
    onClearAll();
    toast({
      title: "Datos Eliminados",
      description: "Toda la información del paciente y las lecturas han sido eliminadas.",
      variant: "default",
    });
  };

  const handleShareWhatsApp = () => {
    let message = `Hola, te comparto mis datos de PresionArt Pro.\n\n`;
    if (patientInfo) {
      message += `Paciente: ${patientInfo.name}\n`;
    }
    if (readings.length > 0) {
      const latestReading = readings[0]; // Assuming readings are sorted with latest first
      message += `Última lectura (${format(new Date(latestReading.date), 'dd MMM yyyy, HH:mm', { locale: es })}): ${latestReading.systolic}/${latestReading.diastolic} mmHg, Pulso: ${latestReading.pulse} lpm\n`;
    }
    message += `\nPor favor, adjunta el archivo 'presionart_pro_datos.json' que puedes generar con el botón "Descargar Datos" en la aplicación.`;
    
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleShareEmail = () => {
    const subject = `Mis datos de PresionArt Pro${patientInfo?.name ? ` - ${patientInfo.name}` : ''}`;
    let body = `Hola,\n\nTe comparto mis datos de la aplicación PresionArt Pro.\n`;
    body += `Por favor, adjunta el archivo 'presionart_pro_datos.json' a este correo. Puedes generar este archivo usando el botón "Descargar Datos" en la aplicación.\n\nResumen:\n`;

    if (patientInfo) {
      body += `Paciente: ${patientInfo.name}\n`;
      if (patientInfo.weight) body += `Peso: ${patientInfo.weight} kg\n`;
      if (patientInfo.height) body += `Talla: ${patientInfo.height} cm\n`;
    }

    if (readings.length > 0) {
      const latestReading = readings[0]; // Assuming readings are sorted with latest first
      body += `Última lectura (${format(new Date(latestReading.date), 'dd MMM yyyy, HH:mm', { locale: es })}): ${latestReading.systolic}/${latestReading.diastolic} mmHg, Pulso: ${latestReading.pulse} lpm (Mano: ${latestReading.hand})\n`;
    } else {
      body += `Aún no hay lecturas registradas.\n`;
    }

    body += `\nSaludos,\n${patientInfo?.name || 'Usuario de PresionArt Pro'}`;

    const mailtoLink = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(mailtoLink, '_blank');
  };
  
  return (
    <Card className="shadow-lg mb-8">
      <CardHeader>
        <CardTitle className="flex items-center text-xl">
          <DatabaseZapIcon className="mr-2 h-5 w-5 text-primary" />
          Gestión de Datos
        </CardTitle>
        <CardDescription>
          Administra tus datos. Para compartir, primero usa "Descargar Datos" para obtener el archivo JSON, luego usa los botones de WhatsApp/Email para redactar un mensaje y adjunta el archivo manualmente.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
        <Button onClick={onDownload} variant="outline" className="w-full">
          <DownloadIcon className="mr-2 h-4 w-4" />
          Descargar Datos
        </Button>
        <Button onClick={onUpload} variant="outline" className="w-full">
          <UploadIcon className="mr-2 h-4 w-4" />
          Cargar Datos (.json)
        </Button>
         <Button onClick={handleShareWhatsApp} variant="outline" className="w-full">
          <MessageSquareShareIcon className="mr-2 h-4 w-4" />
          Preparar WhatsApp
        </Button>
        <Button onClick={handleShareEmail} variant="outline" className="w-full">
          <MailIcon className="mr-2 h-4 w-4" />
          Preparar Email
        </Button>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" className="w-full">
              <Trash2Icon className="mr-2 h-4 w-4" />
              Limpiar Todo
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>¿Estás absolutamente seguro?</AlertDialogTitle>
              <AlertDialogDescription>
                Esta acción no se puede deshacer. Esto eliminará permanentemente toda la información del paciente y todas las lecturas de presión arterial.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={handleClearConfirm} className="bg-destructive hover:bg-destructive/90">
                Sí, limpiar todo
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
};

export default DataManagementControls;


    