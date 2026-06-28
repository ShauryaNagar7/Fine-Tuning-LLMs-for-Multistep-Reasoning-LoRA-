"use client";

import React from 'react';

// Simple custom card components inspired by Shadcn UI
const Card = ({ className = "", children }) => (
  <div className={`rounded-xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm text-slate-100 shadow-xl ${className}`}>
    {children}
  </div>
);

const CardHeader = ({ className = "", children }) => (
  <div className={`flex flex-col space-y-1.5 p-6 ${className}`}>
    {children}
  </div>
);

const CardTitle = ({ className = "", children }) => (
  <h3 className={`font-semibold leading-none tracking-tight ${className}`}>
    {children}
  </h3>
);

const CardContent = ({ className = "", children }) => (
  <div className={`p-6 pt-0 ${className}`}>
    {children}
  </div>
);

export default function EvaluationSidebar({ stats, groundTruth, prediction }) {
  if (!stats && !groundTruth && !prediction) return null;

  return (
    <div className="flex flex-col gap-4 w-full">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Evaluation Stats</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex flex-col gap-1 rounded-lg bg-slate-800/50 p-3">
              <span className="text-slate-400 font-medium tracking-wide text-xs uppercase">Accuracy</span>
              <span className={`text-xl font-bold ${stats?.accuracy ? "text-emerald-400" : "text-rose-400"}`}>
                {stats?.accuracy ? "Match" : "Mismatch"}
              </span>
            </div>
            {stats?.tokens !== undefined && (
              <div className="flex flex-col gap-1 rounded-lg bg-slate-800/50 p-3">
                <span className="text-slate-400 font-medium tracking-wide text-xs uppercase">Tokens</span>
                <span className="text-xl font-bold text-slate-200">{stats?.tokens}</span>
              </div>
            )}
            {stats?.confidence !== undefined && (
              <div className="flex flex-col gap-1 rounded-lg bg-slate-800/50 p-3">
                <span className="text-slate-400 font-medium tracking-wide text-xs uppercase">Confidence</span>
                <span className="text-xl font-bold text-slate-200">{stats?.confidence}%</span>
              </div>
            )}
            {stats?.inferenceTime !== undefined && (
              <div className="flex flex-col gap-1 rounded-lg bg-slate-800/50 p-3">
                <span className="text-slate-400 font-medium tracking-wide text-xs uppercase">Time</span>
                <span className="text-xl font-bold text-slate-200">{stats?.inferenceTime}s</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Ground Truth vs Prediction</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Actual (Ground Truth)</p>
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-md">
              <p className="text-emerald-400 font-mono text-lg break-words">{groundTruth || "—"}</p>
            </div>
          </div>
          
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Model Predicted</p>
            <div className={`p-3 rounded-md border ${
              stats?.accuracy 
                ? "bg-emerald-500/10 border-emerald-500/20" 
                : "bg-rose-500/10 border-rose-500/20"
            }`}>
              <p className={`font-mono text-lg break-words ${
                stats?.accuracy ? "text-emerald-400" : "text-rose-400"
              }`}>
                {prediction || "—"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
