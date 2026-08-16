import React, { useState, useRef, useEffect } from 'react';
import { 
  Plus, Settings, List, ChevronRight, ChevronDown, Monitor, 
  HelpCircle, Keyboard, X, Share2, Grid3x3, Laptop, Headset, 
  Orbit, MousePointer2, Move, ZoomIn, Copy, Download, LayoutTemplate, Map,
  Sparkles, Mic, Volume2, Maximize2, Network, Sun
} from 'lucide-react';

type Node = {
  id: number;
  x: number;
  y: number;
  z: number;
  title: string;
  color: string;
  author: string;
  time: string;
  parentId?: number | null;
};

const INITIAL_NODES: Node[] = [
  { id: 1, x: 0, y: 0, z: 0, title: 'Core Strategy', color: 'border-neon-cyan', author: 'Desktop User', time: '10:42 AM', parentId: null },
  { id: 2, x: 250, y: -100, z: 50, title: 'VR Integration', color: 'border-neon-purple', author: 'Alex (VR)', time: '10:45 AM', parentId: 1 },
  { id: 3, x: -200, y: 150, z: 100, title: 'Q3 Deliverables', color: 'border-neon-accent', author: 'Desktop User', time: '10:50 AM', parentId: 1 },
];

export default function App() {
  // --- Viewport State (3D Transform) ---
  const [rx, setRx] = useState(20);
  const [ry, setRy] = useState(-30);
  const [tx, setTx] = useState(0);
  const [ty, setTy] = useState(0);
  const [zoom, setZoom] = useState(-600);

  const [isDragging, setIsDragging] = useState(false);
  const [dragMode, setDragMode] = useState<'pan' | 'orbit' | null>(null);
  
  // --- App State ---
  const [nodes, setNodes] = useState<Node[]>(INITIAL_NODES);
  const [selectedNode, setSelectedNode] = useState<number | null>(1);
  const [showLegend, setShowLegend] = useState(false);
  const [layoutMode, setLayoutMode] = useState<'galaxy' | 'tree' | 'radial'>('galaxy');
  const [showPiP, setShowPiP] = useState(true);
  const [isDictating, setIsDictating] = useState(false);
  const [isAiThinking, setIsAiThinking] = useState(false);
  
  const lastMouse = useRef({ x: 0, y: 0 });

  // --- Handlers for 3D Viewport Interaction ---
  const handlePointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('.no-drag')) return;
    
    setIsDragging(true);
    lastMouse.current = { x: e.clientX, y: e.clientY };
    
    if (e.button === 2 || e.shiftKey) {
      setDragMode('orbit');
    } else {
      setDragMode('pan');
    }
    
    if (!(e.target as HTMLElement).closest('.node-element')) {
      setSelectedNode(null);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    
    const dx = e.clientX - lastMouse.current.x;
    const dy = e.clientY - lastMouse.current.y;
    lastMouse.current = { x: e.clientX, y: e.clientY };

    if (dragMode === 'orbit') {
      setRy(prev => prev + dx * 0.5);
      setRx(prev => Math.max(-80, Math.min(80, prev - dy * 0.5)));
    } else if (dragMode === 'pan') {
      setTx(prev => prev + dx);
      setTy(prev => prev + dy);
    }
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    setDragMode(null);
  };

  const handleWheel = (e: React.WheelEvent) => {
    if ((e.target as HTMLElement).closest('.no-drag')) return;
    setZoom(prev => Math.max(-3000, Math.min(1000, prev - e.deltaY * 2)));
  };

  const resetView = () => {
    setRx(20); setRy(-30); setTx(0); setTy(0); setZoom(-600);
  };

  // --- Advanced Actions ---
  const handleAiSuggest = () => {
    if (!selectedNode || isAiThinking) return;
    setIsAiThinking(true);
    
    const parent = nodes.find(n => n.id === selectedNode);
    if (!parent) {
      setIsAiThinking(false);
      return;
    }

    setTimeout(() => {
      const newId = Math.max(...nodes.map(n => n.id), 0) + 1;
      const suggestions: Node[] = [
        { id: newId, x: parent.x + 200, y: parent.y - 150, z: parent.z + Math.random() * 50, title: `AI Insight 1`, color: 'border-neon-cyan', author: 'AI Agent', time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}), parentId: parent.id },
        { id: newId + 1, x: parent.x + 250, y: parent.y + 50, z: parent.z - Math.random() * 50, title: `AI Insight 2`, color: 'border-neon-cyan', author: 'AI Agent', time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}), parentId: parent.id },
        { id: newId + 2, x: parent.x + 50, y: parent.y + 200, z: parent.z + Math.random() * 50, title: `AI Insight 3`, color: 'border-neon-cyan', author: 'AI Agent', time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}), parentId: parent.id },
      ];
      setNodes(prev => [...prev, ...suggestions]);
      setIsAiThinking(false);
    }, 1500);
  };

  const toggleDictation = () => {
    setIsDictating(!isDictating);
    if (!isDictating) {
      setTimeout(() => {
        setIsDictating(false);
        const newId = Math.max(...nodes.map(n => n.id), 0) + 1;
        setNodes(prev => [...prev, {
          id: newId,
          x: Math.random() * 400 - 200,
          y: Math.random() * 400 - 200,
          z: Math.random() * 200 - 100,
          title: 'Voice Note Output',
          color: 'border-green-400',
          author: 'Desktop User',
          time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
          parentId: selectedNode || null
        }]);
      }, 2500);
    }
  };

  const getComputedLayout = (mode: 'galaxy' | 'tree' | 'radial', nodes: Node[]): Node[] => {
    if (mode === 'galaxy') return nodes; // Default positions
    
    // Simple mock layout calculation for demonstration
    return nodes.map((node, i) => {
      if (mode === 'tree') {
        const row = node.parentId ? 1 : 0;
        const col = i * 200 - (nodes.length * 100);
        return { ...node, x: col, y: row * 250, z: 0 };
      }
      if (mode === 'radial') {
        if (!node.parentId) return { ...node, x: 0, y: 0, z: 0 };
        const angle = (i / nodes.length) * Math.PI * 2;
        const radius = 300;
        return { ...node, x: Math.cos(angle) * radius, y: Math.sin(angle) * radius, z: Math.sin(angle) * 50 };
      }
      return node;
    });
  };

  const displayNodes = getComputedLayout(layoutMode, nodes);
  const activeNode = nodes.find(n => n.id === selectedNode);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-canvas-bg text-text-primary selection:bg-neon-cyan/30 flex flex-col font-sans">
      
      {/* 1. MULTI-USER SYNC HEADER & SPATIAL AUDIO */}
      <header className="no-drag z-50 h-16 w-full flex items-center justify-between px-6 bg-panel-bg/80 backdrop-blur-xl border-b border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-neon-cyan to-neon-purple flex items-center justify-center shadow-[0_0_15px_rgba(0,242,254,0.4)]">
              <Orbit size={18} className="text-white" />
            </div>
            <h1 className="text-lg font-bold tracking-tight text-white">SpatialMind VR</h1>
          </div>
          
          <div className="h-6 w-[1px] bg-white/10" />
          
          <button className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 transition-colors text-xs font-mono group">
            <span className="text-text-secondary">Room:</span> 
            <span className="text-neon-cyan font-bold">#VR-8492</span>
            <Copy size={12} className="text-text-secondary group-hover:text-white ml-1 opacity-0 group-hover:opacity-100 transition-all" />
          </button>
        </div>

        {/* Participant Tracker & Audio */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-4 px-4 py-1.5 rounded-full bg-black/40 border border-white/5 shadow-inner text-xs font-bold uppercase tracking-wider">
            <div className="flex items-center gap-2 text-text-secondary">
              <Laptop size={14} className="text-neon-cyan" /> 
              <span>Desktop User</span>
            </div>
            <div className="w-[1px] h-3 bg-white/20" />
            <div className="flex items-center gap-2 text-neon-purple">
              <Headset size={14} /> 
              <span>Alex (VR)</span>
              {/* Audio Waveform Simulator */}
              <div className="flex items-center gap-0.5 h-3 ml-1">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="w-0.5 bg-neon-purple rounded-full animate-pulse" 
                       style={{ height: `${Math.random() * 100}%`, animationDelay: `${i * 0.1}s` }} />
                ))}
              </div>
            </div>
          </div>
          
          <button className="flex items-center gap-2 bg-gradient-to-r from-neon-cyan to-neon-purple hover:opacity-90 text-white font-bold rounded-lg px-5 py-2 text-sm shadow-[0_0_20px_rgba(0,242,254,0.3)] transition-all transform hover:scale-105">
            <Headset size={16} /> Enter VR / WebXR
          </button>
        </div>
      </header>

      {/* 2. DUAL SPATIAL CANVAS (3D VIEWPORT) */}
      <main 
        className="flex-1 relative cursor-grab active:cursor-grabbing outline-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onWheel={handleWheel}
        onContextMenu={e => e.preventDefault()}
      >
        <div className="absolute inset-0 flex items-center justify-center" style={{ perspective: '1200px' }}>
          
          {/* 3D Scene Wrapper */}
          <div 
            style={{
              transformStyle: 'preserve-3d',
              transform: `translateZ(${zoom}px) rotateX(${rx}deg) rotateY(${ry}deg) translateX(${tx}px) translateY(${ty}px)`,
              transition: isDragging ? 'none' : 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
            }}
            className="w-0 h-0"
          >
            {/* 3D Floor Grid */}
            <div 
              className="absolute w-[4000px] h-[4000px] -ml-[2000px] -mt-[2000px] border border-white/5 bg-[radial-gradient(ellipse_at_center,transparent_0%,#0B0F19_70%)] pointer-events-none"
              style={{ 
                transform: 'rotateX(90deg) translateZ(-100px)', 
                transformStyle: 'preserve-3d',
                backgroundImage: 'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
                backgroundSize: '100px 100px'
              }}
            >
               <div className="absolute top-1/2 left-1/2 w-4 h-4 -ml-2 -mt-2 rounded-full border-2 border-neon-cyan/50 shadow-[0_0_20px_rgba(0,242,254,0.5)]" />
            </div>

            {/* Simulated SVG Connections (Naive drawing for visualization) */}
            <svg className="absolute inset-0 w-0 h-0 overflow-visible pointer-events-none" style={{ transformStyle: 'preserve-3d' }}>
              {displayNodes.map(node => {
                if (node.parentId === null || node.parentId === undefined) return null;
                const parent = displayNodes.find(n => n.id === node.parentId);
                if (!parent) return null;
                return (
                  <line 
                    key={`line-${node.id}`}
                    x1={parent.x} y1={parent.y} 
                    x2={node.x} y2={node.y} 
                    stroke="rgba(0,242,254,0.3)" strokeWidth="2"
                    style={{ transform: `translateZ(${Math.min(node.z, parent.z)}px)` }}
                  />
                );
              })}
            </svg>

            {/* Nodes */}
            {displayNodes.map(node => (
              <div 
                key={node.id}
                className={`node-element absolute cursor-pointer select-none transition-all duration-500
                  bg-panel-bg/90 backdrop-blur-xl border rounded-xl p-4 w-64 shadow-[0_20px_50px_rgba(0,0,0,0.5)]
                  ${selectedNode === node.id 
                    ? 'border-neon-cyan ring-1 ring-neon-cyan shadow-[0_0_40px_rgba(0,242,254,0.2)] scale-105' 
                    : 'border-white/10 hover:border-white/30'}
                `}
                style={{ 
                  transform: `translate3d(${node.x - 128}px, ${node.y - 40}px, ${node.z}px)`, // centered offset
                }}
                onPointerDown={(e) => { e.stopPropagation(); setSelectedNode(node.id); }}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className={`w-3 h-3 rounded-full bg-canvas-bg border-2 ${node.color} shadow-[0_0_10px_currentColor]`} />
                  <h3 className="font-semibold text-sm tracking-wide text-white">{node.title}</h3>
                </div>
                <div className="mt-3 flex items-center justify-between text-[10px] font-mono text-text-secondary">
                  <span className="bg-black/40 px-2 py-1 rounded">{node.author}</span>
                  <span>{node.time}</span>
                </div>
                {/* AI Glow effect when generating */}
                {isAiThinking && selectedNode === node.id && (
                   <div className="absolute -inset-1 rounded-xl bg-gradient-to-r from-neon-cyan to-neon-purple opacity-30 blur-md animate-pulse -z-10" />
                )}
              </div>
            ))}

            {/* VR Presence Simulation in 3D */}
            <div className="absolute pointer-events-none transition-transform duration-1000" style={{ transform: `translate3d(300px, -150px, 150px)` }}>
              <div className="relative flex flex-col items-center animate-bounce">
                <div className="bg-neon-purple text-black text-[10px] font-bold px-2 py-1 rounded-md mb-2 uppercase tracking-wider shadow-[0_0_15px_rgba(79,172,254,0.6)]">
                  Alex (VR)
                </div>
                <Headset className="text-neon-purple drop-shadow-[0_0_10px_rgba(79,172,254,1)]" size={32} />
                <div className="absolute top-[40px] left-[16px] w-[2px] h-[300px] bg-gradient-to-b from-neon-purple to-transparent origin-top rotate-[-25deg]" />
              </div>
            </div>
          </div>
        </div>

        {/* Viewport UI Overlays */}
        <div className="absolute top-6 left-6 flex flex-col gap-2 no-drag">
          <div className="bg-panel-bg/80 backdrop-blur-md border border-white/10 rounded-lg p-2 flex flex-col gap-2 shadow-2xl">
            <button onClick={() => setDragMode('pan')} className={`p-2 rounded transition-colors ${dragMode === 'pan' ? 'bg-neon-cyan/20 text-neon-cyan' : 'hover:bg-white/10 text-text-secondary hover:text-white'}`} title="Pan">
              <Move size={18} />
            </button>
            <button onClick={() => setDragMode('orbit')} className={`p-2 rounded transition-colors ${dragMode === 'orbit' ? 'bg-neon-cyan/20 text-neon-cyan' : 'hover:bg-white/10 text-text-secondary hover:text-white'}`} title="Orbit">
              <Orbit size={18} />
            </button>
            <div className="h-[1px] w-full bg-white/10" />
            <button onClick={resetView} className="p-2 rounded hover:bg-white/10 text-text-secondary hover:text-white transition-colors" title="Reset View">
              <Maximize2 size={18} />
            </button>
          </div>
        </div>

        {/* Layout Switcher UI Overlay */}
        <div className="absolute top-6 left-20 no-drag">
           <div className="bg-panel-bg/80 backdrop-blur-md border border-white/10 rounded-lg p-1.5 flex gap-1 shadow-2xl">
             <button onClick={() => setLayoutMode('galaxy')} className={`px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-2 transition-colors ${layoutMode === 'galaxy' ? 'bg-white/10 text-white' : 'text-text-secondary hover:text-white'}`}>
                <Orbit size={14} /> Galaxy
             </button>
             <button onClick={() => setLayoutMode('tree')} className={`px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-2 transition-colors ${layoutMode === 'tree' ? 'bg-white/10 text-white' : 'text-text-secondary hover:text-white'}`}>
                <Network size={14} /> Tree
             </button>
             <button onClick={() => setLayoutMode('radial')} className={`px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-2 transition-colors ${layoutMode === 'radial' ? 'bg-white/10 text-white' : 'text-text-secondary hover:text-white'}`}>
                <Sun size={14} /> Radial
             </button>
           </div>
        </div>
      </main>

      {/* VR FPV SIMULATOR (Picture-in-Picture) */}
      {showPiP && (
        <div className="no-drag absolute bottom-28 right-6 w-72 h-48 bg-panel-bg/90 backdrop-blur-xl border border-neon-purple/50 rounded-xl shadow-[0_10px_40px_rgba(79,172,254,0.3)] flex flex-col overflow-hidden z-40">
          <div className="flex items-center justify-between p-2 px-3 bg-neon-purple/20 border-b border-neon-purple/30 text-xs font-mono uppercase tracking-widest text-neon-purple font-bold">
            <span className="flex items-center gap-2"><Monitor size={12} /> VR Lens View (Quest 3)</span>
            <button onClick={() => setShowPiP(false)} className="text-neon-purple hover:text-white">
              <X size={14} />
            </button>
          </div>
          <div className="flex-1 relative bg-black flex items-center justify-center overflow-hidden">
            {/* Simulated FPV Camera */}
            <div className="absolute inset-0 opacity-40 bg-[url('https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&h=400&fit=crop&auto=format')] bg-cover bg-center mix-blend-luminosity" />
            <div className="absolute inset-0 border-4 border-neon-purple/20 rounded-lg pointer-events-none" />
            <div className="absolute top-1/2 left-1/2 w-4 h-4 rounded-full border-2 border-white/50 -ml-2 -mt-2" /> {/* FPV Reticle */}
            <span className="absolute bottom-2 left-2 text-[10px] text-white/50 font-mono">Live Sync</span>
          </div>
        </div>
      )}

      {/* 3. INTERACTIVE SIDEBAR (NODE INSPECTOR) */}
      {selectedNode && activeNode && (
        <aside className="no-drag absolute right-6 top-24 bottom-[320px] w-80 bg-panel-bg/90 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden animate-in slide-in-from-right-8 duration-300 z-30">
          <div className="flex items-center justify-between p-4 border-b border-white/10 bg-black/20">
            <div className="text-xs font-mono uppercase tracking-widest text-text-secondary flex items-center gap-2">
              <Settings size={14} /> Node Inspector
            </div>
            <button onClick={() => setSelectedNode(null)} className="text-text-secondary hover:text-white">
              <X size={16} />
            </button>
          </div>

          <div className="p-5 flex-1 overflow-y-auto">
            <input 
              type="text" 
              value={activeNode.title}
              readOnly
              className="bg-transparent text-xl font-bold outline-none w-full border-b border-white/10 focus:border-neon-cyan pb-2 transition-colors text-white mb-6"
            />
            
            {/* Metadata */}
            <div className="space-y-3 mb-6 bg-black/30 rounded-lg p-4 border border-white/5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-text-secondary">Author</span>
                <span className="font-mono text-white flex items-center gap-1.5">
                  {activeNode.author.includes('VR') ? <Headset size={12} className="text-neon-purple" /> : <Laptop size={12} className="text-neon-cyan" />}
                  {activeNode.author}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-text-secondary">Timestamp</span>
                <span className="font-mono text-white">{activeNode.time}</span>
              </div>
            </div>

            {/* Smart Expand */}
            <div className="mb-6">
               <button 
                 onClick={handleAiSuggest}
                 disabled={isAiThinking}
                 className="w-full relative overflow-hidden group flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg p-3 text-sm font-semibold transition-all text-white disabled:opacity-50"
               >
                 <Sparkles size={16} className={isAiThinking ? "animate-spin text-neon-purple" : "text-neon-cyan"} />
                 {isAiThinking ? 'Generating Sub-Nodes...' : '✨ AI Suggest'}
                 <div className="absolute inset-0 bg-gradient-to-r from-neon-cyan/20 to-neon-purple/20 opacity-0 group-hover:opacity-100 transition-opacity" />
               </button>
            </div>

            {/* Notes */}
            <div className="mb-6">
              <label className="text-xs font-mono uppercase text-text-secondary tracking-widest mb-2 block">Attached Notes</label>
              <textarea 
                className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-sm text-text-secondary h-24 outline-none resize-none focus:border-neon-cyan/50 transition-colors"
                defaultValue="Spatial concept planning notes..."
              />
            </div>
          </div>
        </aside>
      )}

      {/* 4. FLOATING TOOL DOCK */}
      <div className="no-drag absolute bottom-8 left-1/2 -translate-x-1/2 bg-panel-bg/90 backdrop-blur-2xl border border-white/10 rounded-full px-2 py-2 flex items-center gap-1 shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-50">
        
        <button className="group flex items-center gap-2 bg-gradient-to-r from-neon-cyan to-neon-purple hover:opacity-90 text-white rounded-full px-5 py-2.5 transition-all shadow-[0_0_15px_rgba(0,242,254,0.2)] mr-1">
          <Plus size={16} />
          <span className="text-sm font-bold tracking-wide">Add Node</span>
        </button>

        <button 
          onClick={handleAiSuggest}
          className="group flex items-center gap-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-full px-4 py-2.5 transition-all ml-1"
        >
          <Sparkles size={16} className="text-neon-cyan" />
          <span className="text-sm font-semibold">✨ AI Suggest</span>
        </button>

        <button 
          onClick={toggleDictation}
          className={`group flex items-center gap-2 border rounded-full px-4 py-2.5 transition-all ml-1 ${isDictating ? 'bg-red-500/20 border-red-500/50 text-red-400' : 'bg-white/5 hover:bg-white/10 border-white/10 text-white'}`}
        >
          <Mic size={16} className={isDictating ? 'animate-pulse' : ''} />
          <span className="text-sm font-semibold">🎙️ Voice Node</span>
        </button>

        <div className="w-[1px] h-8 bg-white/10 mx-3" />

        <DockButton icon={<Map size={18} />} tooltip="Load Demo Map" />
        <DockButton icon={<Download size={18} />} tooltip="Export JSON" />
        
        <div className="w-[1px] h-8 bg-white/10 mx-3" />

        <button onClick={() => setShowLegend(true)} className="p-3 rounded-full hover:bg-white/10 text-text-secondary hover:text-white transition-all">
          <HelpCircle size={18} />
        </button>
      </div>

      {/* 5. CONTROLS LEGEND MODAL */}
      {showLegend && (
        <div className="no-drag absolute inset-0 z-[100] flex items-center justify-center bg-canvas-bg/80 backdrop-blur-sm">
          <div className="bg-panel-bg border border-white/10 rounded-2xl w-[600px] shadow-2xl relative overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <button 
              onClick={() => setShowLegend(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-text-secondary hover:text-white hover:bg-white/10 transition-colors"
            >
              <X size={20} />
            </button>
            
            <div className="p-6 border-b border-white/10 bg-black/20">
              <h2 className="text-xl font-bold flex items-center gap-3 text-white">
                <Keyboard size={24} className="text-neon-cyan" /> 
                Interaction Legend
              </h2>
              <p className="text-sm text-text-secondary mt-2">Master controls for Desktop and VR participants.</p>
            </div>

            <div className="p-6 grid grid-cols-2 gap-8">
              {/* Desktop */}
              <div>
                <h3 className="text-xs font-mono uppercase tracking-widest text-neon-cyan mb-4 flex items-center gap-2">
                  <Laptop size={14} /> Desktop Controls
                </h3>
                <div className="space-y-3">
                  <LegendRow action="Pan Canvas" input="Left-Click Drag" />
                  <LegendRow action="Orbit 3D" input="Right-Click Drag" />
                  <LegendRow action="Zoom In/Out" input="Scroll Wheel" />
                  <LegendRow action="Edit Node" input="Click Node" />
                </div>
              </div>

              {/* VR */}
              <div>
                <h3 className="text-xs font-mono uppercase tracking-widest text-neon-purple mb-4 flex items-center gap-2">
                  <Headset size={14} /> VR Controller
                </h3>
                <div className="space-y-3">
                  <LegendRow action="Grab Node" input="Trigger" />
                  <LegendRow action="Raycast Select" input="Laser Pointer" />
                  <LegendRow action="Teleport" input="Thumbstick" />
                  <LegendRow action="Scale Canvas" input="Grip Buttons" />
                </div>
              </div>
            </div>
            
            <div className="p-4 bg-gradient-to-r from-neon-cyan/10 to-neon-purple/10 border-t border-white/10 text-center">
              <p className="text-xs text-text-secondary">Changes are synced to the spatial room in real-time.</p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

// --- Helper Components ---

function DockButton({ icon, tooltip, active = false }: { icon: React.ReactNode, tooltip: string, active?: boolean }) {
  return (
    <button 
      className={`relative group p-3 rounded-full transition-all ${active ? 'bg-white/10 text-neon-cyan' : 'hover:bg-white/10 text-text-secondary hover:text-white'}`}
      title={tooltip}
    >
      {icon}
    </button>
  );
}

function LegendRow({ action, input }: { action: string, input: string }) {
  return (
    <div className="flex justify-between items-center text-sm">
      <span className="text-text-secondary">{action}</span>
      <kbd className="bg-black/50 border border-white/10 rounded px-2 py-1 text-[11px] font-mono text-white shadow-inner">
        {input}
      </kbd>
    </div>
  );
}
