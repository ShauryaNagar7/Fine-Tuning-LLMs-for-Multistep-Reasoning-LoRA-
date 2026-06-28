"use client";

import React from 'react';
import { Loader2, CheckCircle2, AlertCircle, Search, Sparkles } from 'lucide-react';

const STATUS_CONFIG = {
  idle: {
    icon: Sparkles,
    text: "Ready to Analyze",
    color: "text-slate-400",
    bg: "bg-slate-400/10",
    border: "border-slate-400/20"
  },
  generating: {
    icon: Loader2,
    text: "Model is thinking...",
    color: "text-blue-400",
    bg: "bg-blue-400/10",
    border: "border-blue-400/30",
    animate: "animate-spin"
  },
  analyzing: {
    icon: Search,
    text: "Parser/Evaluator running...",
    color: "text-purple-400",
    bg: "bg-purple-400/10",
    border: "border-purple-400/30",
    animate: "animate-pulse"
  },
  success: {
    icon: CheckCircle2,
    text: "Analysis Complete",
    color: "text-emerald-400",
    bg: "bg-emerald-400/10",
    border: "border-emerald-400/30"
  },
  error: {
    icon: AlertCircle,
    text: "Process Failed",
    color: "text-rose-400",
    bg: "bg-rose-400/10",
    border: "border-rose-400/30"
  }
};

export default function StatusIndicator({ status }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.idle;
  const Icon = config.icon;

  return (
    <div className={`flex items-center gap-3 px-4 py-2 rounded-full border ${config.bg} ${config.border} ${config.color} transition-all duration-300 w-fit`}>
      <Icon className={`w-4 h-4 ${config.animate}`} />
      <span className="text-sm font-semibold tracking-wide uppercase">{config.text}</span>
    </div>
  );
}
