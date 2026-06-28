"use client";

import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

// Simple custom card component
const Card = ({ className = "", children }) => (
  <div className={`rounded-xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm text-slate-100 shadow-xl ${className}`}>
    {children}
  </div>
);

const COLORS = {
  Logical: '#ef4444',     // rose-500
  Arithmetic: '#f59e0b',  // amber-500
  Other: '#64748b'        // slate-500
};

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-800 border border-slate-700 p-3 rounded-lg shadow-xl outline-none">
        <p className="font-medium text-slate-200 mb-1">{payload[0].name} Error</p>
        <p className="text-sm" style={{ color: payload[0].color }}>
          Count: <span className="font-bold">{payload[0].value}</span>
        </p>
      </div>
    );
  }
  return null;
};

export default function ErrorDashboard({ classificationStats }) {
  if (!classificationStats || (Array.isArray(classificationStats) && classificationStats.length === 0)) {
    return null;
  }

  // Parse stats from object or array
  const data = Array.isArray(classificationStats) ? classificationStats : [
    { name: 'Logical', value: classificationStats.logical || 0 },
    { name: 'Arithmetic', value: classificationStats.arithmetic || 0 },
    { name: 'Other', value: classificationStats.other || 0 },
  ].filter(item => item.value > 0);

  if (data.length === 0) return null;

  return (
    <Card className="w-full">
      <div className="p-6">
        <h3 className="font-semibold leading-none tracking-tight text-lg mb-6">Error Classification</h3>
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[entry.name] || COLORS.Other} stroke="transparent" />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                verticalAlign="bottom" 
                height={36} 
                iconType="circle"
                wrapperStyle={{ fontSize: '13px', paddingTop: '10px', color: '#cbd5e1' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </Card>
  );
}
