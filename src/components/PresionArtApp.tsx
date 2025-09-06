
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
import { format, subDays, subMonths, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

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

const APP_VERSION = "1.0.12"; 
const LOCAL_STORAGE_KEY = 'presionArtProData_v1'; 

export type ReportPeriod = 
  | 'all' 
  | 'last_week' 
  | 'last_2_weeks' 
  | 'last_month' 
  | 'last_2_months' 
  | 'last_3_months' 
  | 'last_6_months';

export default function PresionArtApp() {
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
    setReadings((prevReadings) => [newReading, ...prevReadings].sort((a,b) => parseISO(b.date).getTime() - parseISO(a.date).getTime()));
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
      .sort((a,b) => parseISO(b.date).getTime() - parseISO(a.date).getTime())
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
            // Ensure readings are sorted by date descending upon loading
            setReadings(parsedData.readings.sort((a,b) => parseISO(b.date).getTime() - parseISO(a.date).getTime())); 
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

  const getStatusInfoForReport = (systolic: number, diastolic: number): { text: string; className: string } => {
    if (systolic < 90 || diastolic < 60) return { text: 'Baja', className: 'status-low' };
    if (systolic < 120 && diastolic < 80) return { text: 'Óptima', className: 'status-optimal' };
    if (systolic >= 120 && systolic <= 129 && diastolic < 80) return { text: 'Normal', className: 'status-normal' };
    if ((systolic >= 130 && systolic <= 139) || (diastolic >= 80 && diastolic <= 89)) return { text: 'Normal-Alta', className: 'status-high-normal' };
    if ((systolic >= 140 && systolic <= 159) || (diastolic >= 90 && diastolic <= 99)) return { text: 'Hipertensión Grado 1', className: 'status-hypertension-1' };
    if ((systolic >= 160 && systolic < 180) || (diastolic >= 100 && diastolic < 110)) return { text: 'Hipertensión Grado 2', className: 'status-hypertension-2' };
    if (systolic >= 180 || diastolic >= 110) return { text: 'Hipertensión Grado 3 / Crisis', className: 'status-hypertension-3' };
    return { text: 'N/D', className: 'status-nd' };
  };

  const generateReportHTML = (filteredReadings: BloodPressureReading[], periodLabel: string): string => {
    let patientInfoHtml = '<p>No hay información del paciente registrada.</p>';
    if (patientInfo) {
      patientInfoHtml = `
        <h3>Información del Paciente</h3>
        ${patientInfo.photoDataUri ? `<img src="${patientInfo.photoDataUri}" alt="Foto del paciente" style="max-width: 150px; max-height: 150px; border-radius: 8px; margin-bottom: 10px; border: 1px solid #ddd; object-fit: cover;"/>` : ''}
        <p><strong>Nombre:</strong> ${patientInfo.name || 'N/A'}</p>
        <p><strong>Peso:</strong> ${patientInfo.weight ? patientInfo.weight + ' kg' : 'N/A'}</p>
        <p><strong>Talla:</strong> ${patientInfo.height ? patientInfo.height + ' cm' : 'N/A'}</p>
      `;
    }

    let readingsTableHtml = '<p>No hay lecturas para el periodo seleccionado.</p>';
    if (filteredReadings.length > 0) {
      readingsTableHtml = `
        <table>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Hora</th>
              <th>Sistólica (mmHg)</th>
              <th>Diastólica (mmHg)</th>
              <th>Pulso (lpm)</th>
              <th>Mano</th>
              <th>Estado</th>
              <th>Notas</th>
            </tr>
          </thead>
          <tbody>
            ${filteredReadings.map(r => {
              const status = getStatusInfoForReport(r.systolic, r.diastolic);
              return `
              <tr class="${status.className}">
                <td>${format(parseISO(r.date), 'dd/MM/yyyy', { locale: es })}</td>
                <td>${format(parseISO(r.date), 'HH:mm', { locale: es })}</td>
                <td>${r.systolic}</td>
                <td>${r.diastolic}</td>
                <td>${r.pulse}</td>
                <td style="text-transform: capitalize;">${r.hand}</td>
                <td>${status.text}</td>
                <td>${r.notes || '—'}</td>
              </tr>
            `}).join('')}
          </tbody>
        </table>
      `;
    }

    const reportDate = format(new Date(), "dd 'de' MMMM 'de' yyyy, HH:mm", { locale: es });

    return `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Reporte de Presión Arterial - PresionArt Pro</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; line-height: 1.6; color: #333; }
          .container { max-width: 800px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          h1, h2, h3 { color: hsl(221, 83%, 53%); } /* Primary color from theme */
          h1 { text-align: center; margin-bottom: 30px; }
          h2 { border-bottom: 2px solid hsl(221, 83%, 53%); padding-bottom: 5px; margin-top: 30px; }
          h3 { margin-top: 20px; margin-bottom: 10px; color: hsl(240, 10%, 3.9%);}
          table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 0.9em; }
          th, td { border: 1px solid #ddd; padding: 8px 10px; text-align: left; }
          th { background-color: #f0f0f0; font-weight: bold; }
          tr:nth-child(even) { background-color: #f9f9f9; }
          .footer { text-align: center; margin-top: 30px; font-size: 0.8em; color: #777; }
          .important-note { background-color: #fff3cd; border-left: 5px solid #ffeeba; padding: 10px; margin-top: 20px; font-size: 0.9em; }
          
          /* Status Colors for Table Rows */
          .status-low { background-color: #e0f2fe; } /* Light Blue */
          .status-optimal { background-color: #dcfce7; } /* Light Green */
          .status-normal { background-color: #fef9c3; } /* Light Yellow */
          .status-high-normal { background-color: #ffedd5; } /* Light Orange */
          .status-hypertension-1 { background-color: #fee2e2; } /* Light Red */
          .status-hypertension-2 { background-color: #fecaca; } /* Medium Red */
          .status-hypertension-3 { background-color: #fca5a5; color: #7f1d1d; font-weight: bold; } /* Darker Red */
          .status-nd { background-color: #f3f4f6; } /* Light Gray for N/D */

          @media print {
            button { display: none; }
            .important-note { border: 1px solid #ddd; background-color: #f9f9f9;}
            body { margin: 0; box-shadow: none; border: none; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .container { border: none; box-shadow: none; max-width: 100%; }
            tr { page-break-inside: avoid; }
            .status-low, .status-optimal, .status-normal, .status-high-normal, .status-hypertension-1, .status-hypertension-2, .status-hypertension-3, .status-nd {
                background-color: inherit !important; /* Override for print if needed, but modern browsers handle it well */
            }
          }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>Reporte de Presión Arterial</h1>
          <h2>PresionArt Pro (v${APP_VERSION})</h2>
          
          <p><strong>Periodo del Reporte:</strong> ${periodLabel}</p>
          <p><strong>Fecha de Generación:</strong> ${reportDate}</p>

          ${patientInfoHtml}

          <h2>Lecturas Registradas</h2>
          ${readingsTableHtml}

          <div class="important-note">
            <p><strong>Nota Importante sobre Gráficas:</strong></p>
            <p>Este reporte HTML contiene los datos tabulares de sus lecturas. Las gráficas de tendencias visuales no se incluyen directamente en este archivo.</p>
            <p>Para obtener un reporte en PDF que incluya las gráficas tal como se ven en la aplicación, por favor utilice la función "Imprimir" de su navegador directamente desde la página principal de PresionArt Pro (asegúrese de que las gráficas estén visibles en pantalla) y seleccione "Guardar como PDF" como destino.</p>
          </div>
          
          <div class="footer">
            <p>&copy; ${new Date().getFullYear()} gabogmx. Todos los derechos reservados. PresionArt Pro.</p>
            <p>Este reporte es generado por PresionArt Pro. Consulte a su médico para una interpretación profesional de estos datos.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  };

  const handleGenerateReport = (period: ReportPeriod, periodLabel: string) => {
    const now = new Date();
    let startDate: Date | null = null;

    switch (period) {
      case 'last_week':    startDate = subDays(now, 7); break;
      case 'last_2_weeks': startDate = subDays(now, 14); break;
      case 'last_month':   startDate = subMonths(now, 1); break;
      case 'last_2_months':startDate = subMonths(now, 2); break;
      case 'last_3_months':startDate = subMonths(now, 3); break;
      case 'last_6_months':startDate = subMonths(now, 6); break;
      case 'all':          startDate = null; break;
      default:             startDate = null;
    }

    const filteredReadings = readings.filter(r => {
      if (!startDate) return true; // 'all' data
      return parseISO(r.date) >= startDate;
    }).sort((a,b) => parseISO(b.date).getTime() - parseISO(a.date).getTime()); // Chronological descending

    const htmlContent = generateReportHTML(filteredReadings, periodLabel);
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safePeriodLabel = periodLabel.replace(/[^a-zA-Z0-9]/g, '_');
    a.download = `Reporte_PresionArt_Pro_${format(now, "yyyy-MM-dd")}_${safePeriodLabel}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: 'Reporte HTML Generado',
      description: `El reporte para "${periodLabel}" ha sido descargado. Puede imprimirlo a PDF desde su navegador.`,
    });
  };


  if (!mounted) {
    return (
      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center mb-12 text-center">
          <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary mr-3 h-10 w-10 sm:h-12 sm:w-12">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"></path>
            <path d="M4.5 12.5h2l1.75-2.5L11 15l1.75-2.5 1.5 2.5h2"></path>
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
            <path d="M4.5 12.5h2l1.75-2.5L11 15l1.75-2.5 1.5 2.5h2"></path>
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
            onGenerateReport={handleGenerateReport}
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
