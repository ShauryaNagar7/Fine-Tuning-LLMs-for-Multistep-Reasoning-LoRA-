"use client";

import React, { useMemo } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  MarkerType,
  Handle,
  Position,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

const StepNode = ({ data }) => {
  const isError = data.status === 'error';
  const isMath = data.isMath;

  return (
    <div className={`relative px-5 py-4 shadow-xl rounded-xl border-2 w-[350px] transition-all hover:-translate-y-1 ${
      isError 
        ? 'bg-rose-950/40 border-rose-500/50 shadow-rose-900/20' 
        : 'bg-slate-900/80 border-slate-700 hover:border-slate-500 hover:shadow-blue-900/20'
    }`}>
      <Handle type="target" position={Position.Top} className="w-2 h-2 !bg-slate-500 !border-none" />
      
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ring-2 ${
            isError ? 'bg-rose-900/50 text-rose-300 ring-rose-500/50' : 'bg-slate-800 text-slate-200 ring-slate-600'
          }`}>
            {data.stepNumber}
          </div>
          <h3 className={`font-semibold text-sm ${isError ? 'text-rose-300' : 'text-slate-100'}`}>
            {data.title}
          </h3>
        </div>
        {isError && (
          <AlertCircle className="w-5 h-5 text-rose-500" />
        )}
        {data.status === 'success' && (
          <CheckCircle2 className="w-5 h-5 text-emerald-500/50" />
        )}
      </div>

      <div className="text-sm text-slate-300 leading-relaxed font-medium">
        {isMath ? (
          <div className="p-3 rounded bg-black/40 font-mono text-xs border border-white/5 break-words shadow-inner">
            {data.content}
          </div>
        ) : (
          <p>{data.content}</p>
        )}
      </div>
      
      {isError && (
        <div className="mt-3 inline-flex px-2 py-1 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] rounded font-bold uppercase tracking-widest shadow-sm">
          Hallucination Detected
        </div>
      )}

      <Handle type="source" position={Position.Bottom} className="w-2 h-2 !bg-slate-500 !border-none" />
    </div>
  );
};

const nodeTypes = {
  step: StepNode,
};

export default function ReasoningGraph({ steps }) {
  // Convert steps to nodes and edges
  const { initialNodes, initialEdges } = useMemo(() => {
    if (!steps || steps.length === 0) return { initialNodes: [], initialEdges: [] };

    const nodes = steps.map((step, index) => ({
      id: `step-${index}`,
      type: 'step',
      position: { x: 0, y: index * 200 }, // Vertical layout spacing
      data: {
        stepNumber: index + 1,
        title: step.title,
        content: step.content,
        status: step.status,
        isMath: step.isMath,
      },
    }));

    const edges = [];
    for (let i = 0; i < steps.length - 1; i++) {
      const isSourceError = steps[i].status === 'error';
      edges.push({
        id: `e-${i}-${i + 1}`,
        source: `step-${i}`,
        target: `step-${i + 1}`,
        type: 'smoothstep',
        animated: steps[i].status === 'success' || steps[i].status === 'pending',
        style: {
          stroke: isSourceError ? '#ef4444' : '#64748b',
          strokeWidth: 2,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: isSourceError ? '#ef4444' : '#64748b',
        },
      });
    }

    return { initialNodes: nodes, initialEdges: edges };
  }, [steps]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Update nodes and edges when steps change
  React.useEffect(() => {
    setNodes(initialNodes);
    setEdges(initialEdges);
  }, [initialNodes, initialEdges, setNodes, setEdges]);

  if (!steps || steps.length === 0) return null;

  return (
    <div className="w-full h-[600px] rounded-xl border border-slate-700/50 bg-[#0f172a]/50 overflow-hidden relative shadow-2xl backdrop-blur-sm">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.2}
        maxZoom={1.5}
        proOptions={{ hideAttribution: true }}
      >
        <Background gap={20} size={1} color="#334155" />
        <Controls className="fill-slate-300 bg-slate-800 border-slate-700" />
        <MiniMap 
          nodeColor={(n) => {
            if (n.data?.status === 'error') return '#ef4444';
            if (n.data?.status === 'pending') return '#64748b';
            return '#3b82f6';
          }}
          maskColor="rgba(15, 23, 42, 0.8)"
          className="bg-slate-900 border-slate-700 rounded-md"
        />
      </ReactFlow>
    </div>
  );
}
