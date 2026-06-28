"use client";

import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import PresetPrompts from '@/components/PresetPrompts';
import StatusIndicator from '@/components/StatusIndicator';
import EvaluationSidebar from '@/components/EvaluationSidebar';
import ErrorDashboard from '@/components/ErrorDashboard';
import ReasoningGraph from '@/components/ReasoningGraph';

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [groundTruth, setGroundTruth] = useState('');
  const [status, setStatus] = useState('idle'); // idle, generating, analyzing, success, error
  const [reasoningData, setReasoningData] = useState([]);
  
  // Stats states
  const [prediction, setPrediction] = useState('');
  const [evaluationStats, setEvaluationStats] = useState(null);
  const [classificationStats, setClassificationStats] = useState(null);

  const handleSelectPreset = (question, answer) => {
    setPrompt(question);
    setGroundTruth(answer);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    
    setStatus('generating');
    setReasoningData([]);
    setEvaluationStats(null);
    setClassificationStats(null);
    setPrediction('');

    try {
      setStatus('analyzing');
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const response = await fetch(`${apiUrl}/api/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question: prompt, ground_truth: groundTruth }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      setStatus('success');
      setReasoningData(data.steps || []);
      setPrediction(data.prediction || '');
      setEvaluationStats(data.stats || null);
      setClassificationStats(data.errorClassification || null);

    } catch (error) {
      console.error("Error calling backend:", error);
      setStatus('error');
    }
  };

  const isProcessing = status === 'generating' || status === 'analyzing';

  return (
    <main className="min-h-screen bg-[#0b0f19] text-slate-200 p-4 md:p-8 font-sans selection:bg-blue-500/30">
      <div className="max-w-[1400px] mx-auto space-y-8">
        
        {/* Header Section */}
        <header className="text-center space-y-4 py-8">
          <div className="inline-flex items-center justify-center p-3 bg-blue-500/10 rounded-2xl mb-4">
            <Sparkles className="w-8 h-8 text-blue-400" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 text-transparent bg-clip-text">
            Enhancing Multi-Step Reasoning in LLMs: Fine-Tuning Mistral-7B with QLoRA
          </h1>
        </header>

        {/* Input Section */}
        <section className="max-w-3xl mx-auto space-y-6">
          <PresetPrompts onSelect={handleSelectPreset} disabled={isProcessing} />
          
          <form onSubmit={handleSubmit} className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl blur opacity-25 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative flex flex-col gap-4 bg-slate-900/80 ring-1 ring-slate-800 p-2 rounded-xl backdrop-blur-xl">
              <textarea
                className="w-full bg-transparent border-0 text-slate-200 text-lg p-4 focus:outline-none focus:ring-0 resize-none min-h-[120px] placeholder:text-slate-600"
                placeholder="Enter a complex reasoning prompt or select a preset above..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                disabled={isProcessing}
              />
              <div className="flex items-center justify-between px-4 pb-2">
                <StatusIndicator status={status} />
                <button 
                  type="submit" 
                  disabled={isProcessing || !prompt.trim()}
                  className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-lg transition-all duration-200 shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:shadow-[0_0_25px_rgba(37,99,235,0.5)] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isProcessing ? 'Processing...' : 'Analyze'}
                </button>
              </div>
            </div>
          </form>
        </section>

        {/* Dashboard Grid */}
        {reasoningData.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
            {/* Left Column: Graph (spans 8 columns) */}
            <div className="lg:col-span-8 flex flex-col gap-4">
              <div className="flex items-center gap-2 px-1">
                <div className="w-1.5 h-6 bg-blue-500 rounded-full"></div>
                <h2 className="text-xl font-semibold">Reasoning Process</h2>
              </div>
              <ReasoningGraph steps={reasoningData} />
            </div>

            {/* Right Column: Stats & Evaluation (spans 4 columns) */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              <div className="flex items-center gap-2 px-1">
                <div className="w-1.5 h-6 bg-purple-500 rounded-full"></div>
                <h2 className="text-xl font-semibold">Evaluation</h2>
              </div>
              
              <EvaluationSidebar 
                stats={evaluationStats} 
                groundTruth={groundTruth} 
                prediction={prediction} 
              />
              
              <ErrorDashboard classificationStats={classificationStats} />
            </div>
          </div>
        )}
        
      </div>
    </main>
  );
}
