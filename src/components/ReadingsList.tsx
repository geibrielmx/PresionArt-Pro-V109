
'use client';

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import type { BloodPressureReading } from '@/app/page';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Trash2Icon, ListChecksIcon, AlertTriangleIcon, HandIcon } from 'lucide-react';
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
    if (systolic < 90 || diastolic < 60) return { text: 'Baja', colorClass: 'text-blue-600 dark:text-blue-400', badgeVariant: 'outline' };
    if (systolic < 120 && diastolic < 80) return { text: 'Normal', colorClass: 'text-green-600 dark:text-green-400', badgeVariant: 'default' };
    if (systolic >= 120 && systolic <= 129 && diastolic < 80) return { text: 'Elevada', colorClass: 'text-yellow-600 dark:text-yellow-400', badgeVariant: 'secondary' };
    if ((systolic >= 130 && systolic <= 139) || (diastolic >= 80 && diastolic <= 89)) return { text: 'Hipertensión Etapa 1', colorClass: 'text-orange-600 dark:text-orange-400', badgeVariant: 'secondary' };
    if ((systolic >= 140 && systolic < 180) || (diastolic >= 90 && diastolic < 120)) return { text: 'Hipertensión Etapa 2', colorClass: 'text-red-600 dark:text-red-400', badgeVariant: 'destructive' };
    if (systolic >= 180 || diastolic >= 120) return { text: 'Crisis Hipertensiva', colorClass: 'text-red-700 dark:text-red-500 font-bold', badgeVariant: 'destructive' };
    return { text: 'N/D', colorClass: 'text-muted-foreground', badgeVariant: 'outline' };
  };

  if (readings.length === 0) {
    return (
      <Card className="shadow-lg min-h-[400px] flex flex-col">
        <CardHeader>
          <CardTitle className="flex items-center text-xl">
            <ListChecksIcon className="mr-2 h-5 w-5 text-primary" />
            Historial de Lecturas
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-grow flex items-center justify-center">
          <p className="text-muted-foreground text-center py-10">Aún no hay lecturas registradas. Añade tu primera lectura usando el formulario.</p>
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
          Historial de Lecturas
        </CardTitle>
        {latestReading && (
             <CardDescription>
                Tu última lectura del {format(new Date(latestReading.date), "dd 'de' MMMM 'de' yyyy 'a las' p", { locale: es })} es <span className={`font-semibold ${latestStatus.colorClass}`}>{latestReading.systolic}/{latestReading.diastolic} mmHg</span> (Pulso: {latestReading.pulse} lpm, Mano: {latestReading.hand}). Estado: <Badge variant={latestStatus.badgeVariant} className={latestStatus.colorClass}>{latestStatus.text}</Badge>.
                {(latestStatus.text === 'Hipertensión Etapa 2' || latestStatus.text === 'Crisis Hipertensiva') && (
                    <span className="ml-2 text-destructive flex items-center"><AlertTriangleIcon className="h-4 w-4 mr-1"/> Busca consejo médico si es consistentemente alta.</span>
                )}
            </CardDescription>
        )}
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] w-full pr-1">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[100px]">Fecha</TableHead>
                <TableHead className="w-[80px]">Hora</TableHead>
                <TableHead className="text-right w-[60px]">Sis.</TableHead>
                <TableHead className="text-right w-[60px]">Dia.</TableHead>
                <TableHead className="text-right w-[60px]">Pulso</TableHead>
                <TableHead className="w-[90px]">Mano</TableHead>
                <TableHead className="w-[150px]">Estado</TableHead>
                <TableHead>Notas</TableHead>
                <TableHead className="text-right w-[80px]">Acción</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {readings.map((reading) => {
                const status = getStatusInfo(reading.systolic, reading.diastolic);
                return (
                  <TableRow key={reading.id}>
                    <TableCell>{format(new Date(reading.date), 'dd MMM yy', { locale: es })}</TableCell>
                    <TableCell>{format(new Date(reading.date), 'p', { locale: es })}</TableCell>
                    <TableCell className={`text-right font-medium ${status.colorClass}`}>{reading.systolic}</TableCell>
                    <TableCell className={`text-right font-medium ${status.colorClass}`}>{reading.diastolic}</TableCell>
                    <TableCell className="text-right">{reading.pulse}</TableCell>
                    <TableCell className="capitalize text-xs">{reading.hand}</TableCell>
                    <TableCell>
                      <Badge variant={status.badgeVariant} className={`${status.colorClass} border-current`}>{status.text}</Badge>
                    </TableCell>
                    <TableCell className="max-w-[120px] text-xs truncate hover:whitespace-normal hover:overflow-visible" title={reading.notes}>{reading.notes || '—'}</TableCell>
                    <TableCell className="text-right">
                       <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive h-8 w-8">
                            <Trash2Icon className="h-4 w-4" />
                            <span className="sr-only">Eliminar</span>
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>¿Estás completamente seguro?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Esta acción no se puede deshacer. Esto eliminará permanentemente esta lectura de presión arterial:
                              <br /><strong>{format(new Date(reading.date), "dd MMM yyyy 'a las' p", { locale: es })} - {reading.systolic}/{reading.diastolic} mmHg</strong>.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => onDeleteReading(reading.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Sí, eliminarla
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

