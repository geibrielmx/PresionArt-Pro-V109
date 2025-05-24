
'use client';

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import type { BloodPressureReading } from '@/app/page';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Trash2Icon, ListChecksIcon, AlertTriangleIcon, ChevronUpIcon, ChevronDownIcon } from 'lucide-react';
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
  onMoveReading: (id: string, direction: 'up' | 'down') => void;
}

const ReadingsList: React.FC<ReadingsListProps> = ({ readings, onDeleteReading, onMoveReading }) => {

  const getStatusInfo = (systolic: number, diastolic: number): { text: string; colorClass: string; badgeVariant: "default" | "secondary" | "destructive" | "outline" } => {
    if (systolic < 90 || diastolic < 60) return { text: 'Baja', colorClass: 'text-blue-600 dark:text-blue-400', badgeVariant: 'outline' };
    if (systolic < 120 && diastolic < 80) return { text: 'Óptima', colorClass: 'text-green-600 dark:text-green-400', badgeVariant: 'default' };
    if (systolic >= 120 && systolic <= 129 && diastolic < 80) return { text: 'Normal', colorClass: 'text-yellow-600 dark:text-yellow-400', badgeVariant: 'secondary' };
    if ((systolic >= 130 && systolic <= 139) || (diastolic >= 80 && diastolic <= 89)) return { text: 'Normal-Alta', colorClass: 'text-orange-500 dark:text-orange-400', badgeVariant: 'secondary' };
    if ((systolic >= 140 && systolic <= 159) || (diastolic >= 90 && diastolic <= 99)) return { text: 'Hipertensión Grado 1', colorClass: 'text-red-500 dark:text-red-400', badgeVariant: 'destructive' };
    if ((systolic >= 160 && systolic < 180) || (diastolic >= 100 && diastolic < 110)) return { text: 'Hipertensión Grado 2', colorClass: 'text-red-600 dark:text-red-500', badgeVariant: 'destructive' };
    if (systolic >= 180 || diastolic >= 110) return { text: 'Hipertensión Grado 3 / Crisis', colorClass: 'text-red-700 dark:text-red-600 font-bold', badgeVariant: 'destructive' };
    return { text: 'N/D', colorClass: 'text-muted-foreground', badgeVariant: 'outline' };
  };

  // For the summary, always find the chronologically latest reading
  const chronologicallyLatestReading = readings.length > 0
    ? [...readings].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]
    : null;
  
  const latestStatusInfo = chronologicallyLatestReading 
    ? getStatusInfo(chronologicallyLatestReading.systolic, chronologicallyLatestReading.diastolic)
    : null;

  if (readings.length === 0) {
    return (
      <Card className="shadow-lg min-h-[calc(theme(spacing.96)_+_theme(spacing.20))] flex flex-col">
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
  
  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center text-xl">
          <ListChecksIcon className="mr-2 h-5 w-5 text-primary" />
          Historial de Lecturas
        </CardTitle>
        {chronologicallyLatestReading && latestStatusInfo && (
             <CardDescription>
                Última lectura (cronológica): {format(new Date(chronologicallyLatestReading.date), "dd MMM yyyy, p", { locale: es })} - <span className={`font-semibold ${latestStatusInfo.colorClass}`}>{chronologicallyLatestReading.systolic}/{chronologicallyLatestReading.diastolic} mmHg</span> (Pulso: {chronologicallyLatestReading.pulse} lpm, Mano: {chronologicallyLatestReading.hand}). Estado: <Badge variant={latestStatusInfo.badgeVariant} className={`${latestStatusInfo.colorClass} border-current`}>{latestStatusInfo.text}</Badge>.
                {(latestStatusInfo.text.includes('Hipertensión Grado') || latestStatusInfo.text.includes('Crisis')) && (
                    <span className="ml-2 text-destructive flex items-center text-xs"><AlertTriangleIcon className="h-4 w-4 mr-1"/> Consulte a su médico.</span>
                )}
            </CardDescription>
        )}
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[calc(theme(spacing.96)_+_theme(spacing.20))] w-full pr-1"> 
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]">Mover</TableHead>
                <TableHead className="w-[90px]">Fecha</TableHead>
                <TableHead className="w-[70px]">Hora</TableHead>
                <TableHead className="text-right w-[50px]">Sis.</TableHead>
                <TableHead className="text-right w-[50px]">Dia.</TableHead>
                <TableHead className="text-right w-[50px]">Pulso</TableHead>
                <TableHead className="w-[80px]">Mano</TableHead>
                <TableHead className="w-[150px]">Estado</TableHead>
                <TableHead className="min-w-[100px]">Notas</TableHead>
                <TableHead className="text-right w-[70px]">Eliminar</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {readings.map((reading, index) => {
                const status = getStatusInfo(reading.systolic, reading.diastolic);
                return (
                  <TableRow key={reading.id}>
                    <TableCell className="py-1 px-1 text-xs">
                      <div className="flex flex-col">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-5 w-5 text-muted-foreground hover:text-primary"
                          onClick={() => onMoveReading(reading.id, 'up')}
                          disabled={index === 0}
                          title="Mover hacia arriba"
                        >
                          <ChevronUpIcon className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-5 w-5 text-muted-foreground hover:text-primary"
                          onClick={() => onMoveReading(reading.id, 'down')}
                          disabled={index === readings.length - 1}
                          title="Mover hacia abajo"
                        >
                          <ChevronDownIcon className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell className="py-2 px-2 text-xs">{format(new Date(reading.date), 'dd MMM yy', { locale: es })}</TableCell>
                    <TableCell className="py-2 px-2 text-xs">{format(new Date(reading.date), 'p', { locale: es })}</TableCell>
                    <TableCell className={`text-right font-medium ${status.colorClass} py-2 px-2 text-xs`}>{reading.systolic}</TableCell>
                    <TableCell className={`text-right font-medium ${status.colorClass} py-2 px-2 text-xs`}>{reading.diastolic}</TableCell>
                    <TableCell className="text-right py-2 px-2 text-xs">{reading.pulse}</TableCell>
                    <TableCell className="capitalize text-xs py-2 px-2">{reading.hand}</TableCell>
                    <TableCell className="py-2 px-1">
                      <Badge variant={status.badgeVariant} className={`${status.colorClass} border-current text-[10px] px-1.5 py-0.5`}>{status.text}</Badge>
                    </TableCell>
                    <TableCell className="max-w-[100px] text-xs truncate hover:whitespace-normal hover:overflow-visible py-2 px-2" title={reading.notes}>{reading.notes || '—'}</TableCell>
                    <TableCell className="text-right py-1 px-2">
                       <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive h-7 w-7">
                            <Trash2Icon className="h-3.5 w-3.5" />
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

