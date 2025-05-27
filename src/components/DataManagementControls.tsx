
'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { DownloadIcon, UploadIcon, Trash2Icon, DatabaseZapIcon, MessageSquareShareIcon, MailIcon, FileTextIcon } from 'lucide-react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import type { PatientInfo, BloodPressureReading, ReportPeriod } from '@/app/page';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';


interface DataManagementControlsProps {
  onDownload: () => void;
  onUpload: () => void; 
  onClearAll: () => void;
  patientInfo: PatientInfo | null;
  readings: BloodPressureReading[];
  onGenerateReport: (period: ReportPeriod, periodLabel: string) => void;
}

const reportPeriodOptions: { value: ReportPeriod; label: string }[] = [
  { value: 'last_week', label: 'Última Semana' },
  { value: 'last_2_weeks', label: 'Últimas 2 Semanas' },
  { value: 'last_month', label: 'Último Mes' },
  { value: 'last_2_months', label: 'Últimos 2 Meses' },
  { value: 'last_3_months', label: 'Últimos 3 Meses' },
  { value: 'last_6_months', label: 'Últimos 6 Meses' },
  { value: 'all', label: 'Todos los Datos' },
];

const DataManagementControls: React.FC<DataManagementControlsProps> = ({ 
  onDownload, 
  onUpload, 
  onClearAll,
  patientInfo,
  readings,
  onGenerateReport
}) => {
  const { toast } = useToast();
  const [selectedPeriod, setSelectedPeriod] = useState<ReportPeriod>('last_month');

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
      const latestReading = readings.sort((a,b) => parseISO(b.date).getTime() - parseISO(a.date).getTime())[0];
      message += `Última lectura (${format(parseISO(latestReading.date), 'dd MMM yyyy, HH:mm', { locale: es })}): ${latestReading.systolic}/${latestReading.diastolic} mmHg, Pulso: ${latestReading.pulse} lpm\n`;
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
      const latestReading = readings.sort((a,b) => parseISO(b.date).getTime() - parseISO(a.date).getTime())[0];
      body += `Última lectura (${format(parseISO(latestReading.date), 'dd MMM yyyy, HH:mm', { locale: es })}): ${latestReading.systolic}/${latestReading.diastolic} mmHg, Pulso: ${latestReading.pulse} lpm (Mano: ${latestReading.hand})\n`;
    } else {
      body += `Aún no hay lecturas registradas.\n`;
    }

    body += `\nSaludos,\n${patientInfo?.name || 'Usuario de PresionArt Pro'}`;

    const mailtoLink = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(mailtoLink, '_blank');
  };

  const handleGenerateReportClick = () => {
    const selectedOption = reportPeriodOptions.find(opt => opt.value === selectedPeriod);
    if (selectedOption) {
      onGenerateReport(selectedPeriod, selectedOption.label);
    } else {
      toast({
        title: "Error",
        description: "Periodo de reporte no válido seleccionado.",
        variant: "destructive",
      });
    }
  };
  
  return (
    <Card className="shadow-lg mb-8">
      <CardHeader>
        <CardTitle className="flex items-center text-xl">
          <DatabaseZapIcon className="mr-2 h-5 w-5 text-primary" />
          Gestión de Datos y Reportes
        </CardTitle>
        <CardDescription>
          Administra tus datos. Para compartir, primero usa "Descargar Datos" para obtener el archivo JSON, luego usa los botones de WhatsApp/Email para redactar un mensaje y adjunta el archivo manualmente. 
          Para generar un reporte PDF, primero genera el reporte HTML y luego utiliza la opción "Imprimir a PDF" de tu navegador. 
          Para incluir las gráficas en un PDF, usa la función "Imprimir a PDF" del navegador sobre la página completa de la aplicación (no sólo el reporte HTML).
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <Button onClick={onDownload} variant="outline" className="w-full">
            <DownloadIcon className="mr-2 h-4 w-4" />
            Descargar Datos (.json)
          </Button>
          <Button onClick={onUpload} variant="outline" className="w-full">
            <UploadIcon className="mr-2 h-4 w-4" />
            Subir Datos (.json)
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
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
           <Button onClick={handleShareWhatsApp} variant="outline" className="w-full">
            <MessageSquareShareIcon className="mr-2 h-4 w-4" />
            Preparar WhatsApp
          </Button>
          <Button onClick={handleShareEmail} variant="outline" className="w-full">
            <MailIcon className="mr-2 h-4 w-4" />
            Preparar Email
          </Button>
        </div>

        <div className="pt-4 border-t">
          <h3 className="text-lg font-medium mb-2 text-primary">Generar Reporte</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <Label htmlFor="report-period" className="mb-1 block text-sm font-medium text-foreground">Periodo del Reporte</Label>
              <Select value={selectedPeriod} onValueChange={(value: ReportPeriod) => setSelectedPeriod(value)}>
                <SelectTrigger id="report-period" className="w-full">
                  <SelectValue placeholder="Seleccionar periodo" />
                </SelectTrigger>
                <SelectContent>
                  {reportPeriodOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleGenerateReportClick} className="w-full sm:w-auto self-end bg-accent hover:bg-accent/90">
              <FileTextIcon className="mr-2 h-4 w-4" />
              Generar Reporte HTML
            </Button>
          </div>
        </div>

      </CardContent>
    </Card>
  );
};

export default DataManagementControls;


    