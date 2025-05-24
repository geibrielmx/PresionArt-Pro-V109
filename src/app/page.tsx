
'use client';

import React, { useState, useEffect } from 'react';
import BloodPressureForm from '@/components/BloodPressureForm';
import ReadingsList from '@/components/ReadingsList';
import BloodPressureChart from '@/components/BloodPressureChart';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export interface BloodPressureReading {
  id: string;
  date: string; // Store as ISO string
  systolic: number;
  diastolic: number;
  pulse: number;
  notes?: string;
}

export default function Home() {
  const [readings, setReadings] = useState<BloodPressureReading[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Load readings from localStorage if available
    const storedReadings = localStorage.getItem('bpReadings');
    if (storedReadings) {
      try {
        const parsedReadings = JSON.parse(storedReadings);
        if (Array.isArray(parsedReadings)) {
          setReadings(parsedReadings);
        }
      } catch (error) {
        console.error("Failed to parse readings from localStorage", error);
        localStorage.removeItem('bpReadings'); // Clear corrupted data
      }
    }
  }, []);

  useEffect(() => {
    if (mounted) {
      // Save readings to localStorage
      localStorage.setItem('bpReadings', JSON.stringify(readings));
    }
  }, [readings, mounted]);

  const addReading = (reading: Omit<BloodPressureReading, 'id' | 'date'>) => {
    const newReading: BloodPressureReading = {
      ...reading,
      id: new Date().toISOString() + Math.random().toString(36).substring(2, 15), // More unique ID
      date: new Date().toISOString(),
    };
    setReadings((prevReadings) => [newReading, ...prevReadings]);
  };

  const deleteReading = (id: string) => {
    setReadings((prevReadings) => prevReadings.filter(reading => reading.id !== id));
  };

  if (!mounted) {
    // To prevent hydration mismatch with localStorage and show a loading state
    return (
      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8 text-center text-primary">Monitor de Presión Arterial</h1>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="ml-4 text-muted-foreground">Cargando lecturas...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 py-8">
      <header className="mb-12 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-primary">Registro de Presión Arterial</h1>
        <p className="text-muted-foreground mt-2">Lleva un registro de tu presión arterial y pulso.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-1">
          <BloodPressureForm onAddReading={addReading} />
        </div>

        <div className="lg:col-span-2">
          <ReadingsList readings={readings} onDeleteReading={deleteReading} />
        </div>
      </div>

      {readings.length > 1 && (
        <Card className="mt-8 shadow-lg">
          <CardHeader>
            <CardTitle>Tendencias de la Presión Arterial</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <BloodPressureChart readings={readings} />
          </CardContent>
        </Card>
      )}
    </main>
  );
}
