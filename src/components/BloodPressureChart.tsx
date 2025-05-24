
'use client';

import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';
import type { BloodPressureReading } from '@/app/page'; // Ensure correct import path
import { format } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';


interface BloodPressureChartProps {
  readings: BloodPressureReading[];
}

const BloodPressureChart: React.FC<BloodPressureChartProps> = ({ readings }) => {
  const chartData = readings
    .map(r => ({
      name: format(new Date(r.date), 'MMM dd HH:mm'), // Formatted for X-axis label
      dateObj: new Date(r.date), // For sorting
      systolic: r.systolic,
      diastolic: r.diastolic,
      pulse: r.pulse,
    }))
    .sort((a, b) => a.dateObj.getTime() - b.dateObj.getTime());

  if (readings.length < 2) {
    return <p className="text-muted-foreground text-center py-6">Not enough data to display a chart. At least two readings are needed to show trends.</p>;
  }
  
  const allBpValues = readings.flatMap(r => [r.systolic, r.diastolic]);
  const minBp = Math.min(...allBpValues);
  const maxBp = Math.max(...allBpValues);
  
  const yDomainBp: [number | string, number | string] = [
    Math.max(0, Math.floor((minBp - 10) / 10) * 10), // Ensure domain starts at a multiple of 10, not below 0
    Math.ceil((maxBp + 10) / 10) * 10,      // Ensure domain ends at a multiple of 10
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-popover p-3 rounded-md border border-border shadow-lg">
          <p className="label text-sm font-medium text-popover-foreground">{`${label}`}</p>
          {payload.map((entry: any, index: number) => (
            <p key={`item-${index}`} style={{ color: entry.color }} className="text-xs">
              {`${entry.name}: ${entry.value} ${entry.name.includes('Pulse') ? 'bpm' : 'mmHg'}`}
            </p>
          ))}
           {payload[0] && payload[1] && (
            <p className="text-xs text-muted-foreground mt-1">
              BP: {payload.find(p => p.dataKey === 'systolic')?.value}/{payload.find(p => p.dataKey === 'diastolic')?.value} mmHg
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-[400px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={chartData}
          margin={{
            top: 5,
            right: 20, // Adjusted for better label visibility
            left: 0,  // Adjusted for better label visibility
            bottom: 50, // Increased for angled X-axis labels
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis 
            dataKey="name" 
            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} 
            angle={-45} 
            textAnchor="end" 
            interval="preserveStartEnd" // Show first and last, and some in between
            dy={10} // Offset for angled labels
          />
          <YAxis 
            yAxisId="bp"
            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} 
            domain={yDomainBp}
            label={{ value: 'mmHg', angle: -90, position: 'insideLeft', fill: 'hsl(var(--muted-foreground))', fontSize: 12, dy: -10 }}
          />
          <YAxis 
            yAxisId="pulse"
            orientation="right"
            tick={{ fill: 'hsl(var(--chart-4))', fontSize: 10 }}
            domain={['auto', 'auto']} // Auto domain for pulse
            label={{ value: 'bpm', angle: 90, position: 'insideRight', fill: 'hsl(var(--chart-4))', fontSize: 12, dy: 10 }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend verticalAlign="top" height={36} iconSize={10} wrapperStyle={{fontSize: '12px'}}/>
          
          {/* Reference lines for normal BP */}
          <ReferenceLine yAxisId="bp" y={120} label={{ value: "Sys. Normal Max", position: "insideTopRight", fontSize:9, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--accent))" strokeDasharray="3 3" />
          <ReferenceLine yAxisId="bp" y={80} label={{ value: "Dia. Normal Max", position: "insideBottomRight", fontSize:9, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--accent))" strokeDasharray="3 3" />


          <Line yAxisId="bp" type="monotone" dataKey="systolic" stroke="hsl(var(--chart-1))" strokeWidth={2} activeDot={{ r: 5 }} name="Systolic" dot={{r:3}} />
          <Line yAxisId="bp" type="monotone" dataKey="diastolic" stroke="hsl(var(--chart-2))" strokeWidth={2} activeDot={{ r: 5 }} name="Diastolic" dot={{r:3}} />
          <Line yAxisId="pulse" type="monotone" dataKey="pulse" stroke="hsl(var(--chart-4))" strokeWidth={2} activeDot={{ r: 5 }} name="Pulse" dot={{r:3}} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default BloodPressureChart;
