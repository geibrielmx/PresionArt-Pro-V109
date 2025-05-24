
'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import type { BloodPressureReading } from '@/app/page';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { Trash2Icon, ListChecksIcon, AlertTriangleIcon, ChevronUpIcon, ChevronDownIcon, EditIcon, FileWarningIcon, Maximize2Icon, Minimize2Icon } from 'lucide-react';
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
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";


interface ReadingsListProps {
  readings: BloodPressureReading[];
  onDeleteReading: (id: string) => void;
  onMoveReading: (id: string, direction: 'up' | 'down') => void;
  onEditReading: (reading: BloodPressureReading) => void;
  onDeleteSelectedReadings: (ids: string[]) => void;
  isExpanded: boolean;
  onToggleExpand: () => void;
}

const ReadingsList: React.FC<ReadingsListProps> = ({ 
  readings, 
  onDeleteReading, 
  onMoveReading, 
  onEditReading, 
  onDeleteSelectedReadings,
  isExpanded,
  onToggleExpand
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    setSelectedIds(prevSelectedIds => prevSelectedIds.filter(id => readings.some(r => r.id === id)));
  }, [readings]);

  const handleSelectAll = (checked: boolean | 'indeterminate') => {
    if (checked === true) {
      setSelectedIds(readings.map(r => r.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: string, checked: boolean) => {
    setSelectedIds(prev => 
      checked ? [...prev, id] : prev.filter(selectedId => selectedId !== id)
    );
  };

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

  const chronologicallyLatestReading = readings.length > 0
    ? [...readings].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]
    : null;
  
  const latestStatusInfo = chronologicallyLatestReading 
    ? getStatusInfo(chronologicallyLatestReading.systolic, chronologicallyLatestReading.diastolic)
    : null;

  const isAllSelected = readings.length > 0 && selectedIds.length === readings.length;
  const isIndeterminate = selectedIds.length > 0 && selectedIds.length < readings.length;

  const scrollAreaHeightClass = isExpanded 
    ? "h-[calc(80vh-8rem)]" // Ajusta este valor según sea necesario para la vista expandida
    : "h-[calc(theme(spacing.96)_+_theme(spacing.12)_-_1rem)]";


  if (readings.length === 0 && !isExpanded) { // No mostrar placeholder si está expandido y vacío, podría ser confuso
    return (
      <Card className="shadow-lg min-h-[calc(theme(spacing.96)_+_theme(spacing.20))] flex flex-col">
        <CardHeader>
          <CardTitle className="flex items-center text-xl">
            <ListChecksIcon className="mr-2 h-5 w-5 text-primary" />
            Historial de Lecturas
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-grow flex items-center justify-center">
          <div className="text-center text-muted-foreground py-10">
            <FileWarningIcon className="mx-auto h-12 w-12 mb-4 text-gray-400" />
            <p className="font-semibold">Aún no hay lecturas registradas.</p>
            <p className="text-sm">Añade tu primera lectura usando el formulario.</p>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <TooltipProvider>
      <Card className={`shadow-lg ${isExpanded ? 'h-full flex flex-col' : ''}`}>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center text-xl">
              <ListChecksIcon className="mr-2 h-5 w-5 text-primary" />
              Historial de Lecturas
            </CardTitle>
            {!isExpanded && chronologicallyLatestReading && latestStatusInfo && (
                 <CardDescription className="mt-1">
                    Última lectura (cronológica): {format(new Date(chronologicallyLatestReading.date), "dd MMM yyyy, p", { locale: es })} - <span className={`font-semibold ${latestStatusInfo.colorClass}`}>{chronologicallyLatestReading.systolic}/{chronologicallyLatestReading.diastolic} mmHg</span> (Pulso: {chronologicallyLatestReading.pulse} lpm, Mano: {chronologicallyLatestReading.hand}). Estado: <Badge variant={latestStatusInfo.badgeVariant} className={`${latestStatusInfo.colorClass} border-current`}>{latestStatusInfo.text}</Badge>.
                    {(latestStatusInfo.text.includes('Hipertensión Grado') || latestStatusInfo.text.includes('Crisis')) && (
                        <span className="ml-2 text-destructive flex items-center text-xs"><AlertTriangleIcon className="h-4 w-4 mr-1"/> Consulte a su médico.</span>
                    )}
                </CardDescription>
            )}
          </div>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={onToggleExpand} className="ml-auto">
                {isExpanded ? <Minimize2Icon className="h-5 w-5" /> : <Maximize2Icon className="h-5 w-5" />}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{isExpanded ? 'Contraer Tabla' : 'Expandir Tabla'}</p>
            </TooltipContent>
          </Tooltip>
        </CardHeader>
        <CardContent className={`flex-grow overflow-hidden ${isExpanded ? 'p-0 sm:p-2 md:p-4' : ''}`}>
          {selectedIds.length > 0 && (
            <div className="mb-4 p-3 bg-muted rounded-md flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{selectedIds.length} registro(s) seleccionado(s)</span>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm">
                    <Trash2Icon className="mr-2 h-4 w-4" />
                    Eliminar Seleccionados
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>¿Confirmar eliminación?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Esta acción no se puede deshacer. Se eliminarán permanentemente {selectedIds.length} registro(s) seleccionados.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => {
                        onDeleteSelectedReadings(selectedIds);
                        setSelectedIds([]); 
                      }}
                      className="bg-destructive hover:bg-destructive/90"
                    >
                      Sí, eliminar
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          )}
          <ScrollArea className={`${scrollAreaHeightClass} w-full pr-1 ${isExpanded ? 'border rounded-md' : ''}`}> 
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[40px] px-2">
                    <Checkbox
                      checked={isAllSelected || (isIndeterminate ? 'indeterminate' : false)}
                      onCheckedChange={(checked) => handleSelectAll(checked)}
                      aria-label="Seleccionar todo"
                    />
                  </TableHead>
                  <TableHead className="w-[50px] px-1">Mover</TableHead>
                  <TableHead className="w-[100px] px-2">Fecha</TableHead>
                  <TableHead className="w-[70px] px-2">Hora</TableHead>
                  <TableHead className="text-right w-[50px] px-2">Sis.</TableHead>
                  <TableHead className="text-right w-[50px] px-2">Dia.</TableHead>
                  <TableHead className="text-right w-[50px] px-2">Pulso</TableHead>
                  <TableHead className="w-[80px] px-2">Mano</TableHead>
                  <TableHead className="w-[150px] px-2">Estado</TableHead>
                  <TableHead className="min-w-[100px] px-2">Notas</TableHead>
                  <TableHead className="text-center w-[100px] px-1">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {readings.map((reading, index) => {
                  const status = getStatusInfo(reading.systolic, reading.diastolic);
                  return (
                    <TableRow key={reading.id} data-state={selectedIds.includes(reading.id) ? "selected" : ""}>
                      <TableCell className="py-1 px-2">
                        <Checkbox
                          checked={selectedIds.includes(reading.id)}
                          onCheckedChange={(checked) => handleSelectOne(reading.id, !!checked)}
                          aria-label={`Seleccionar lectura ${reading.id}`}
                        />
                      </TableCell>
                      <TableCell className="py-1 px-1 text-xs">
                        <div className="flex flex-col items-center">
                           <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-5 w-5 text-muted-foreground hover:text-primary"
                                onClick={() => onMoveReading(reading.id, 'up')}
                                disabled={index === 0}
                              >
                                <ChevronUpIcon className="h-3.5 w-3.5" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent side="top"><p>Mover hacia arriba</p></TooltipContent>
                          </Tooltip>
                           <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-5 w-5 text-muted-foreground hover:text-primary"
                                onClick={() => onMoveReading(reading.id, 'down')}
                                disabled={index === readings.length - 1}
                              >
                                <ChevronDownIcon className="h-3.5 w-3.5" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent side="bottom"><p>Mover hacia abajo</p></TooltipContent>
                          </Tooltip>
                        </div>
                      </TableCell>
                      <TableCell className="py-2 px-2 text-xs">{format(new Date(reading.date), 'dd MMM yy', { locale: es })}</TableCell>
                      <TableCell className="py-2 px-2 text-xs">{format(new Date(reading.date), 'HH:mm', { locale: es })}</TableCell>
                      <TableCell className={`text-right font-medium ${status.colorClass} py-2 px-2 text-xs`}>{reading.systolic}</TableCell>
                      <TableCell className={`text-right font-medium ${status.colorClass} py-2 px-2 text-xs`}>{reading.diastolic}</TableCell>
                      <TableCell className="text-right py-2 px-2 text-xs">{reading.pulse}</TableCell>
                      <TableCell className="capitalize text-xs py-2 px-2">{reading.hand}</TableCell>
                      <TableCell className="py-2 px-1">
                        <Badge variant={status.badgeVariant} className={`${status.colorClass} border-current text-[10px] px-1.5 py-0.5`}>{status.text}</Badge>
                      </TableCell>
                      <TableCell className="max-w-[100px] text-xs truncate hover:whitespace-normal hover:overflow-visible py-2 px-2" title={reading.notes}>{reading.notes || '—'}</TableCell>
                      <TableCell className="text-center py-1 px-1">
                        <div className="flex justify-center space-x-1">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-blue-500 h-7 w-7" onClick={() => onEditReading(reading)}>
                                <EditIcon className="h-3.5 w-3.5" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent><p>Editar</p></TooltipContent>
                          </Tooltip>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                               <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive h-7 w-7">
                                <Trash2Icon className="h-3.5 w-3.5" />
                              </Button>
                            </AlertDialogTrigger>
                             <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive h-7 w-7">
                                    <Trash2Icon className="h-3.5 w-3.5" />
                                    <span className="sr-only">Eliminar</span>
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent><p>Eliminar</p></TooltipContent>
                              </Tooltip>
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
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
        {readings.length > 0 && (
           <CardFooter className={`text-xs text-muted-foreground pt-4 border-t ${isExpanded ? 'mt-auto' : ''}`}>
             <p>Total de registros: {readings.length}. Mostrando en el orden guardado.</p>
           </CardFooter>
        )}
      </Card>
    </TooltipProvider>
  );
};

export default ReadingsList;

