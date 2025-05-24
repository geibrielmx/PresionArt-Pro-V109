
'use client';

import React, { useState, useEffect, useRef } from 'react';
import BloodPressureForm from '@/components/BloodPressureForm';
import ReadingsList from '@/components/ReadingsList';
import BloodPressureChart from '@/components/BloodPressureChart';
import PatientInfoForm from '@/components/PatientInfoForm';
import DataManagementControls from '@/components/DataManagementControls';
import EditReadingModal from '@/components/EditReadingModal';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

export interface BloodPressureReading {
  id: string;
  date: string; // ISO string
  systolic: number;
  diastolic: number;
  pulse: number;
  hand: 'izquierda' | 'derecha' | 'no especificada';
  notes?: string;
}

export interface PatientInfo {
  name: string;
  weight: string;
  height: string;
  photoDataUri?: string;
}

export interface AppData {
  patientInfo: PatientInfo | null;
  readings: BloodPressureReading[];
  appVersion: string;
}

const APP_VERSION = "1.0.9"; 
const LOCAL_STORAGE_KEY = 'presionArtProData_v1'; 

export default function Home() {
  const [patientInfo, setPatientInfo] = useState<PatientInfo | null>(null);
  const [readings, setReadings] = useState<BloodPressureReading[]>([]);
  const [mounted, setMounted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const [editingReading, setEditingReading] = useState<BloodPressureReading | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isReadingsListExpanded, setIsReadingsListExpanded] = useState(false);

  useEffect(() => {
    setMounted(true);
    const storedData = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (storedData) {
      try {
        const parsedData: AppData = JSON.parse(storedData);
        setPatientInfo(parsedData.patientInfo);
        setReadings(parsedData.readings || []); 
      } catch (error) {
        console.error("Fallo al parsear datos de localStorage", error);
        localStorage.removeItem(LOCAL_STORAGE_KEY); 
      }
    }
  }, []);

  useEffect(() => {
    if (mounted) {
      const appData: AppData = { patientInfo, readings, appVersion: APP_VERSION };
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(appData));
    }
  }, [patientInfo, readings, mounted]);

  const handleSavePatientInfo = (info: PatientInfo) => {
    setPatientInfo(info);
  };

  const addReading = (readingData: Omit<BloodPressureReading, 'id'> & { date: string }) => {
    const newReading: BloodPressureReading = {
      ...readingData, 
      id: new Date().toISOString() + Math.random().toString(36).substring(2, 15),
    };
    setReadings((prevReadings) => [newReading, ...prevReadings]);
  };

  const deleteReading = (id: string) => {
    setReadings((prevReadings) => prevReadings.filter(reading => reading.id !== id));
  };

  const deleteMultipleReadings = (ids: string[]) => {
    setReadings((prevReadings) => prevReadings.filter(reading => !ids.includes(reading.id)));
    toast({
      title: `${ids.length} lectura(s) eliminada(s)`,
      description: 'Los registros seleccionados han sido eliminados.',
      variant: 'default',
    });
  };
  
  const updateReading = (updatedReading: BloodPressureReading) => {
    setReadings((prevReadings) => 
      prevReadings.map(r => r.id === updatedReading.id ? updatedReading : r)
    );
    toast({
      title: 'Lectura Actualizada',
      description: 'El registro ha sido actualizado exitosamente.',
      variant: 'default',
      className: 'bg-green-500 text-white',
    });
  };

  const handleOpenEditModal = (reading: BloodPressureReading) => {
    setEditingReading(reading);
    setIsEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setEditingReading(null);
  };

  const handleSaveChangesFromModal = (updatedReading: BloodPressureReading) => {
    updateReading(updatedReading);
    handleCloseEditModal();
  };

  const moveReading = (id: string, direction: 'up' | 'down') => {
    setReadings((prevReadings) => {
      const index = prevReadings.findIndex(r => r.id === id);
      if (index === -1) return prevReadings;

      const newReadings = [...prevReadings];
      if (direction === 'up' && index > 0) {
        [newReadings[index - 1], newReadings[index]] = [newReadings[index], newReadings[index - 1]];
      } else if (direction === 'down' && index < newReadings.length - 1) {
        [newReadings[index + 1], newReadings[index]] = [newReadings[index], newReadings[index + 1]];
      }
      return newReadings;
    });
  };

  const handleDownloadData = () => {
    const appData: AppData = { patientInfo, readings, appVersion: APP_VERSION };
    const jsonString = JSON.stringify(appData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'presionart_pro_datos.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleUploadData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const text = e.target?.result as string;
          const parsedData: AppData = JSON.parse(text);
          
          if (parsedData && Array.isArray(parsedData.readings)) {
            setPatientInfo(parsedData.patientInfo || null);
            // Conservar el orden de las lecturas del archivo
            setReadings(parsedData.readings); 
            toast({
              title: 'Datos Cargados',
              description: 'La información ha sido cargada exitosamente desde el archivo.',
              variant: 'default',
            });
          } else {
            console.error("Archivo JSON inválido o formato incorrecto.");
             toast({
              title: 'Error de Carga',
              description: 'Archivo JSON inválido o formato incorrecto.',
              variant: 'destructive',
            });
          }
        } catch (error) {
          console.error("Error al leer o parsear el archivo:", error);
          toast({
            title: 'Error de Carga',
            description: 'No se pudo leer o parsear el archivo. Asegúrate de que sea un archivo JSON válido de PresionArt Pro.',
            variant: 'destructive',
          });
        }
      };
      reader.readAsText(file);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleClearAllData = () => {
    // Confirmation is handled within DataManagementControls
    setPatientInfo(null);
    setReadings([]);
    localStorage.removeItem(LOCAL_STORAGE_KEY);
  };
  
  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  const toggleReadingsListExpansion = () => {
    setIsReadingsListExpanded(prev => !prev);
  };

  if (!mounted) {
    return (
      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center mb-12 text-center">
          <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary mr-3 h-10 w-10 sm:h-12 sm:w-12">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"></path>
            <path d="M4 12h2l2-3 3 5 2-3 2 3h2"></path>
          </svg>
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-primary">PresionArt Pro</h1>
            <p className="text-xs sm:text-sm text-muted-foreground">Monitor de Presión Arterial v{APP_VERSION}</p>
          </div>
        </div>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="ml-4 text-muted-foreground">Cargando datos...</p>
        </div>
      </main>
    );
  }

  const leftHandReadings = readings.filter(r => r.hand === 'izquierda');
  const rightHandReadings = readings.filter(r => r.hand === 'derecha');

  return (
    <main className="container mx-auto px-4 py-8">
      <header className="mb-12">
        <div className="flex items-center justify-center text-center">
           <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary mr-3 h-10 w-10 sm:h-12 sm:w-12">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"></path>
            <path d="M4.5 12.5h2l1.75-2.5 3.5 5 1.75-2.5 1.5 2.5h2"></path>
           </svg>
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-primary">PresionArt Pro</h1>
            <p className="text-xs sm:text-sm text-muted-foreground">Monitor de Presión Arterial v{APP_VERSION}</p>
          </div>
        </div>
      </header>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start mb-8">
        {!isReadingsListExpanded && (
          <div className="lg:col-span-1 space-y-8">
            <PatientInfoForm currentData={patientInfo} onSave={handleSavePatientInfo} />
            <BloodPressureForm onAddReading={addReading} />
          </div>
        )}
        <div className={isReadingsListExpanded ? "lg:col-span-3" : "lg:col-span-2"}>
           <ReadingsList 
             readings={readings} 
             onDeleteReading={deleteReading} 
             onMoveReading={moveReading}
             onEditReading={handleOpenEditModal}
             onDeleteSelectedReadings={deleteMultipleReadings}
             isExpanded={isReadingsListExpanded}
             onToggleExpand={toggleReadingsListExpansion}
           />
        </div>
      </div>

      {!isReadingsListExpanded && (
        <>
          <DataManagementControls
            onDownload={handleDownloadData}
            onUpload={triggerFileUpload}
            onClearAll={handleClearAllData}
            patientInfo={patientInfo}
            readings={readings}
          />
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleUploadData}
            accept=".json"
            className="hidden"
          />
        </>
      )}

      {editingReading && (
        <EditReadingModal
          reading={editingReading}
          isOpen={isEditModalOpen}
          onClose={handleCloseEditModal}
          onSave={handleSaveChangesFromModal}
        />
      )}

      {!isReadingsListExpanded && readings.length > 1 && (
        <Card className="mt-8 shadow-lg">
          <CardHeader>
            <CardTitle>Tendencias Generales de la Presión Arterial</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <BloodPressureChart readings={readings} />
          </CardContent>
        </Card>
      )}

      {!isReadingsListExpanded && leftHandReadings.length > 1 && (
        <Card className="mt-8 shadow-lg">
          <CardHeader>
            <CardTitle>Tendencias Mano Izquierda</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <BloodPressureChart readings={leftHandReadings} />
          </CardContent>
        </Card>
      )}

      {!isReadingsListExpanded && rightHandReadings.length > 1 && (
        <Card className="mt-8 shadow-lg">
          <CardHeader>
            <CardTitle>Tendencias Mano Derecha</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <BloodPressureChart readings={rightHandReadings} />
          </CardContent>
        </Card>
      )}

      <footer className="text-center mt-12 py-6 border-t">
        <p className="text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} gabogmx. Todos los derechos reservados. PresionArt Pro.
        </p>
      </footer>
    </main>
  );
}
    

    
