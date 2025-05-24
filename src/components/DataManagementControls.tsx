
'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { DownloadIcon, UploadIcon, Trash2Icon, DatabaseZapIcon } from 'lucide-react';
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


interface DataManagementControlsProps {
  onDownload: () => void;
  onUpload: () => void; // This will trigger the file input on the parent
  onClearAll: () => void;
}

const DataManagementControls: React.FC<DataManagementControlsProps> = ({ onDownload, onUpload, onClearAll }) => {
  const { toast } = useToast();

  const handleClearConfirm = () => {
    onClearAll();
    toast({
      title: "Datos Eliminados",
      description: "Toda la información del paciente y las lecturas han sido eliminadas.",
      variant: "default",
    });
  };
  
  return (
    <Card className="shadow-lg mb-8">
      <CardHeader>
        <CardTitle className="flex items-center text-xl">
          <DatabaseZapIcon className="mr-2 h-5 w-5 text-primary" />
          Gestión de Datos
        </CardTitle>
        <CardDescription>
          Administra tus datos guardados. Puedes descargar una copia de seguridad, cargar datos previamente guardados o limpiar todo.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col sm:flex-row sm:justify-around gap-4">
        <Button onClick={onDownload} variant="outline" className="w-full sm:w-auto">
          <DownloadIcon className="mr-2 h-4 w-4" />
          Descargar Datos
        </Button>
        <Button onClick={onUpload} variant="outline" className="w-full sm:w-auto">
          <UploadIcon className="mr-2 h-4 w-4" />
          Cargar Datos (.json)
        </Button>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" className="w-full sm:w-auto">
              <Trash2Icon className="mr-2 h-4 w-4" />
              Limpiar Todos los Datos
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
