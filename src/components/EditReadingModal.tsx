
'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription, DialogClose } from '@/components/ui/dialog';
import type { BloodPressureReading } from '@/app/page';
import { useToast } from '@/hooks/use-toast';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { CalendarIcon, ClockIcon, SaveIcon } from 'lucide-react';

interface EditReadingModalProps {
  reading: BloodPressureReading | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedReading: BloodPressureReading) => void;
}

const EditReadingModal: React.FC<EditReadingModalProps> = ({ reading, isOpen, onClose, onSave }) => {
  const [date, setDate] = useState<Date | undefined>();
  const [time, setTime] = useState<string>(''); // HH:mm format
  const [systolic, setSystolic] = useState<string>('');
  const [diastolic, setDiastolic] = useState<string>('');
  const [pulse, setPulse] = useState<string>('');
  const [hand, setHand] = useState<'izquierda' | 'derecha' | 'no especificada'>('no especificada');
  const [notes, setNotes] = useState<string>('');
  const { toast } = useToast();

  useEffect(() => {
    if (reading) {
      const readingDate = parseISO(reading.date);
      setDate(readingDate);
      setTime(format(readingDate, 'HH:mm'));
      setSystolic(String(reading.systolic));
      setDiastolic(String(reading.diastolic));
      setPulse(String(reading.pulse));
      setHand(reading.hand);
      setNotes(reading.notes || '');
    }
  }, [reading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reading) return;

    const systolicNum = parseInt(systolic);
    const diastolicNum = parseInt(diastolic);
    const pulseNum = parseInt(pulse);

    if (isNaN(systolicNum) || systolicNum <= 30 || systolicNum >= 300) {
      toast({ title: 'Valor Sistólico Inválido', description: 'La presión sistólica debe ser un número entre 30 y 300.', variant: 'destructive' });
      return;
    }
    if (isNaN(diastolicNum) || diastolicNum <= 30 || diastolicNum >= 200) {
      toast({ title: 'Valor Diastólico Inválido', description: 'La presión diastólica debe ser un número entre 30 y 200.', variant: 'destructive' });
      return;
    }
    if (isNaN(pulseNum) || pulseNum <= 30 || pulseNum >= 250) {
      toast({ title: 'Valor de Pulso Inválido', description: 'El pulso debe ser un número entre 30 y 250.', variant: 'destructive' });
      return;
    }
    if (systolicNum <= diastolicNum) {
      toast({ title: 'Error Lógico', description: 'La presión sistólica normalmente debe ser más alta que la diastólica.', variant: 'destructive' });
      return;
    }
     if (hand === 'no especificada') {
      toast({ title: 'Mano no especificada', description: 'Por favor, selecciona la mano utilizada para la medición.', variant: 'destructive' });
      return;
    }
    if (!date) {
      toast({ title: 'Fecha Requerida', description: 'Por favor, selecciona una fecha.', variant: 'destructive' });
      return;
    }

    let finalDate = new Date(date);
    if (time) {
      const [hours, minutes] = time.split(':').map(Number);
      if (!isNaN(hours) && !isNaN(minutes)) {
        finalDate.setHours(hours, minutes, 0, 0);
      } else {
        toast({ title: 'Hora Inválida', description: 'El formato de hora debe ser HH:mm.', variant: 'destructive'});
        return;
      }
    } else { // If time is empty, default to 00:00 for the selected date
        finalDate.setHours(0, 0, 0, 0);
    }

    const updatedReading: BloodPressureReading = {
      ...reading,
      date: finalDate.toISOString(),
      systolic: systolicNum,
      diastolic: diastolicNum,
      pulse: pulseNum,
      hand,
      notes,
    };
    onSave(updatedReading);
  };
  
  if (!isOpen || !reading) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Editar Lectura</DialogTitle>
          <DialogDescription>Modifica los detalles de la lectura de presión arterial.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="edit-date">Fecha</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={`w-full justify-start text-left font-normal ${!date && "text-muted-foreground"}`}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP", { locale: es }) : <span>Seleccionar fecha</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    initialFocus
                    locale={es}
                    captionLayout="dropdown-buttons"
                    fromYear={new Date().getFullYear() - 10}
                    toYear={new Date().getFullYear() + 1}
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div>
              <Label htmlFor="edit-time">Hora</Label>
               <div className="relative">
                <ClockIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="edit-time"
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="edit-systolic">Sistólica</Label>
              <Input id="edit-systolic" type="number" value={systolic} onChange={(e) => setSystolic(e.target.value)} required min="30" max="300" />
            </div>
            <div>
              <Label htmlFor="edit-diastolic">Diastólica</Label>
              <Input id="edit-diastolic" type="number" value={diastolic} onChange={(e) => setDiastolic(e.target.value)} required min="30" max="200" />
            </div>
            <div>
              <Label htmlFor="edit-pulse">Pulso</Label>
              <Input id="edit-pulse" type="number" value={pulse} onChange={(e) => setPulse(e.target.value)} required min="30" max="250" />
            </div>
          </div>
          
          <div>
            <Label>Mano Utilizada</Label>
            <RadioGroup value={hand} onValueChange={(value: 'izquierda' | 'derecha' | 'no especificada') => setHand(value)} className="flex space-x-4 pt-1">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="izquierda" id="edit-hand-left" />
                <Label htmlFor="edit-hand-left">Izquierda</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="derecha" id="edit-hand-right" />
                <Label htmlFor="edit-hand-right">Derecha</Label>
              </div>
            </RadioGroup>
          </div>

          <div>
            <Label htmlFor="edit-notes">Notas (Opcional)</Label>
            <Textarea id="edit-notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />
          </div>
          
          <DialogFooter className="pt-4">
            <DialogClose asChild>
                <Button type="button" variant="outline">Cancelar</Button>
            </DialogClose>
            <Button type="submit">
                <SaveIcon className="mr-2 h-4 w-4"/>
                Guardar Cambios
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditReadingModal;
