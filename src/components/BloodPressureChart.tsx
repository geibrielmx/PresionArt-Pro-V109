
'use client';

import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceArea } from 'recharts';
import type { BloodPressureReading } from '@/app/page';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface BloodPressureChartProps {
  readings: BloodPressureReading[];
}

const BloodPressureChart: React.FC<BloodPressureChartProps> = ({ readings }) => {
  const chartData = readings
    .map(r => ({
      name: format(new Date(r.date), 'dd MMM HH:mm', { locale: es }), // Formatted for X-axis label
      dateObj: new Date(r.date), // For sorting
      systolic: r.systolic,
      diastolic: r.diastolic,
      pulse: r.pulse,
    }))
    .sort((a, b) => a.dateObj.getTime() - b.dateObj.getTime());

  if (readings.length < 2) {
    return <p className="text-muted-foreground text-center py-6">No hay suficientes datos para mostrar un gráfico. Se necesitan al menos dos lecturas para mostrar tendencias.</p>;
  }
  
  const allBpValues = readings.flatMap(r => [r.systolic, r.diastolic]);
  const minBp = Math.min(...allBpValues);
  const maxBp = Math.max(...allBpValues);
  
  const yDomainBp: [number, number] = [
    Math.max(0, Math.floor((minBp - 20) / 10) * 10), 
    Math.min(300, Math.ceil((maxBp + 20) / 10) * 10),      
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-popover p-3 rounded-md border border-border shadow-lg">
          <p className="label text-sm font-medium text-popover-foreground">{`${label}`}</p>
          {payload.map((entry: any, index: number) => (
            <p key={`item-${index}`} style={{ color: entry.color }} className="text-xs">
              {`${entry.name}: ${entry.value} ${entry.name.includes('Pulso') ? 'lpm' : 'mmHg'}`}
            </p>
          ))}
           {payload[0] && payload[1] && (
            <p className="text-xs text-muted-foreground mt-1">
              PA: {payload.find(p => p.dataKey === 'systolic')?.value}/{payload.find(p => p.dataKey === 'diastolic')?.value} mmHg
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  const referenceAreaLabelStyle = {
    fontSize: '9px',
    fill: 'hsl(var(--muted-foreground))',
    opacity: 0.7,
  };

  return (
    <div className="h-[400px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={chartData}
          margin={{
            top: 5,
            right: 20, 
            left: 0,  
            bottom: 50, 
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis 
            dataKey="name" 
            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} 
            angle={-45} 
            textAnchor="end" 
            interval="preserveStartEnd" 
            dy={10} 
          />
          <YAxis 
            yAxisId="bp"
            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} 
            domain={yDomainBp}
            label={{ value: 'mmHg', angle: -90, position: 'insideLeft', fill: 'hsl(var(--muted-foreground))', fontSize: 12, dy: -10 }}
            allowDataOverflow={true}
          />
          <YAxis 
            yAxisId="pulse"
            orientation="right"
            tick={{ fill: 'hsl(var(--chart-4))', fontSize: 10 }}
            domain={['auto', 'auto']} 
            label={{ value: 'lpm', angle: 90, position: 'insideRight', fill: 'hsl(var(--chart-4))', fontSize: 12, dy: 10 }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend verticalAlign="top" height={36} iconSize={10} wrapperStyle={{fontSize: '12px'}}/>
          
          {/* Reference Areas for Blood Pressure Status (Systolic-based) */}
          <ReferenceArea yAxisId="bp" y1={yDomainBp[0]} y2={89} fill="hsla(221, 83%, 60%, 0.07)" strokeOpacity={0} label={{ value: "Baja (<90)", position:"insideTopLeft", dx: 5, dy: 5, ...referenceAreaLabelStyle }} ifOverflow="hidden" />
          <ReferenceArea yAxisId="bp" y1={90} y2={119} fill="hsla(160, 70%, 45%, 0.07)" strokeOpacity={0} label={{ value: "Normal (90-119)", position:"insideTopLeft", dx: 5, dy: 5, ...referenceAreaLabelStyle }} ifOverflow="hidden" />
          <ReferenceArea yAxisId="bp" y1={120} y2={129} fill="hsla(43, 74%, 66%, 0.07)" strokeOpacity={0} label={{ value: "Elevada (120-129)", position:"insideTopLeft", dx: 5, dy: 5, ...referenceAreaLabelStyle }} ifOverflow="hidden" />
          <ReferenceArea yAxisId="bp" y1={130} y2={139} fill="hsla(30, 90%, 55%, 0.07)" strokeOpacity={0} label={{ value: "Etapa 1 (130-139)", position:"insideTopLeft", dx: 5, dy: 5, ...referenceAreaLabelStyle }} ifOverflow="hidden" />
          <ReferenceArea yAxisId="bp" y1={140} y2={159} fill="hsla(0, 72%, 51%, 0.07)" strokeOpacity={0} label={{ value: "Etapa 2 (140-159)", position:"insideTopLeft", dx: 5, dy: 5, ...referenceAreaLabelStyle }} ifOverflow="hidden" />
          <ReferenceArea yAxisId="bp" y1={160} y2={179} fill="hsla(0, 72%, 51%, 0.10)" strokeOpacity={0} label={{ value: "Etapa 3 (160-179)", position:"insideTopLeft", dx: 5, dy: 5, ...referenceAreaLabelStyle }} ifOverflow="hidden" />
          <ReferenceArea yAxisId="bp" y1={180} y2={yDomainBp[1]} fill="hsla(0, 72%, 51%, 0.13)" strokeOpacity={0} label={{ value: "Crisis (>180)", position:"insideTopLeft", dx: 5, dy: 5, ...referenceAreaLabelStyle }} ifOverflow="hidden" />

          <Line yAxisId="bp" type="monotone" dataKey="systolic" stroke="hsl(var(--chart-1))" strokeWidth={2} activeDot={{ r: 5 }} name="Sistólica" dot={{r:3}} />
          <Line yAxisId="bp" type="monotone" dataKey="diastolic" stroke="hsl(var(--chart-2))" strokeWidth={2} activeDot={{ r: 5 }} name="Diastólica" dot={{r:3}} />
          <Line yAxisId="pulse" type="monotone" dataKey="pulse" stroke="hsl(var(--chart-4))" strokeWidth={2} activeDot={{ r: 5 }} name="Pulso" dot={{r:3}} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default BloodPressureChart;

