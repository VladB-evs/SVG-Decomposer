
import React, { useState, useRef, useEffect } from 'react';
import JSZip from 'jszip';
import { 
  FileUp, 
  Download, 
  Layers, 
  Info, 
  CheckCircle2, 
  Loader2,
  Image as ImageIcon,
  Copy,
  Grid,
  Square,
  Check,
  Monitor,
  Trophy,
  Zap,
  Activity
} from 'lucide-react';
import { processSVG } from './services/svgProcessor';
import { convertSvgToImage } from './services/imageExporter';
import { SVGAnalysis, SVGLayer } from './types';

type BgMode = 'checker' | 'white' | 'black';
type ExportFormat = 'svg' | 'png' | 'jpeg';

interface Stats {
  totalFiles: number;
  totalLayers: number;
  maxComplexity: number;
}

export default function App() {
  const [analysis, setAnalysis] = useState<SVGAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [bgMode, setBgMode] = useState<BgMode>('checker');
  const [error, setError] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  const [batchFormat, setBatchFormat] = useState<ExportFormat>('svg');
  const [processingExport, setProcessingExport] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Persistence for Stats
  const [stats, setStats] = useState<Stats>(() => {
    const saved = localStorage.getItem('svg_decomposer_stats');
    return saved ? JSON.parse(saved) : { totalFiles: 0, totalLayers: 0, maxComplexity: 0 };
  });

  useEffect(() => {
    localStorage.setItem('svg_decomposer_stats', JSON.stringify(stats));
  }, [stats]);

  const updateStats = (newLayersCount: number) => {
    setStats(prev => ({
      totalFiles: prev.totalFiles + 1,
      totalLayers: prev.totalLayers + newLayersCount,
      maxComplexity: Math.max(prev.maxComplexity, newLayersCount)
    }));
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.svg') && file.type !== 'image/svg+xml') {
      setError('Please upload a valid SVG file.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const text = await file.text();
      const result = await processSVG(text);
      setAnalysis(result);
      updateStats(result.layers.length);
    } catch (err: any) {
      setError(err.message || 'Error processing SVG.');
    } finally {
      setLoading(false);
    }
  };

  const downloadLayer = async (layer: SVGLayer, format: ExportFormat) => {
    try {
      let href = layer.thumbnail;
      let filename = `${layer.name.toLowerCase().replace(/\s+/g, '_')}.${format}`;

      if (format !== 'svg') {
        href = await convertSvgToImage(layer.content, format);
      }

      const link = document.createElement('a');
      link.href = href;
      link.download = filename;
      link.click();
    } catch (err) {
      console.error('Download failed', err);
    }
  };

  const handleDownloadAll = async () => {
    if (!analysis) return;
    setProcessingExport(true);

    try {
      const zip = new JSZip();
      
      for (const layer of analysis.layers) {
        const filename = `${layer.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.${batchFormat}`;
        
        if (batchFormat === 'svg') {
          zip.file(filename, layer.content);
        } else {
          const dataUrl = await convertSvgToImage(layer.content, batchFormat as 'png' | 'jpeg');
          const base64Data = dataUrl.split(',')[1];
          zip.file(filename, base64Data, { base64: true });
        }
      }

      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const link = document.createElement('a');
      link.href = url;
      link.download = `bundle-${analysis.layers.length}-layers-${batchFormat}.zip`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError('Export failed. Please try a different format.');
    } finally {
      setProcessingExport(false);
    }
  };

  const updateLayerName = (index: number, newName: string) => {
    if (!analysis) return;
    const newLayers = [...analysis.layers];
    newLayers[index].name = newName;
    setAnalysis({ ...analysis, layers: newLayers });
  };

  const copyToClipboard = async (content: string, id: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopyStatus(id);
      setTimeout(() => setCopyStatus(null), 2000);
    } catch (err) {
      console.error('Failed to copy!', err);
    }
  };

  const clear = () => {
    setAnalysis(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const getBgClass = () => {
    if (bgMode === 'checker') return 'bg-[radial-gradient(#e2e8f0_1.5px,transparent_1.5px)] [background-size:20px_20px] bg-slate-50';
    if (bgMode === 'white') return 'bg-white';
    return 'bg-slate-900';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      {/* Header */}
      <header className="mb-16 flex flex-col items-center">
        <div className="relative group cursor-default">
          <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
          <div className="relative inline-flex items-center justify-center p-5 bg-slate-900 rounded-3xl mb-8 shadow-2xl">
            <Layers className="text-white w-10 h-10" />
          </div>
        </div>
        <h1 className="text-6xl font-black text-slate-900 tracking-tight text-center bg-clip-text text-transparent bg-gradient-to-b from-slate-900 to-slate-700">
          SVG Decomposer
        </h1>
        <p className="mt-6 text-slate-500 max-w-xl text-center font-medium leading-relaxed text-lg">
          Transform complex vector graphics into organized, production-ready layer bundles. Designed for high-end UI workflows.
        </p>

        {/* Global Lifetime Stats */}
        <div className="mt-10 flex flex-wrap justify-center gap-4 sm:gap-8">
          <div className="flex flex-col items-center bg-white px-6 py-3 rounded-2xl shadow-sm border border-slate-100">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Processed</span>
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-500" />
              <span className="text-xl font-black text-slate-800 tracking-tighter">{stats.totalFiles} SVGs</span>
            </div>
          </div>
          <div className="flex flex-col items-center bg-white px-6 py-3 rounded-2xl shadow-sm border border-slate-100">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Layers Extracted</span>
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500" />
              <span className="text-xl font-black text-slate-800 tracking-tighter">{stats.totalLayers}</span>
            </div>
          </div>
          <div className="flex flex-col items-center bg-white px-6 py-3 rounded-2xl shadow-sm border border-slate-100">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Complexity Record</span>
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-indigo-500" />
              <span className="text-xl font-black text-slate-800 tracking-tighter">{stats.maxComplexity} Layers</span>
            </div>
          </div>
        </div>
      </header>

      {!analysis ? (
        <div className="max-w-3xl mx-auto">
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="group relative border-2 border-dashed border-slate-300 rounded-[3rem] p-32 text-center hover:border-indigo-500 hover:bg-white transition-all duration-500 cursor-pointer shadow-sm overflow-hidden"
          >
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleFileUpload} 
              className="hidden" 
              accept=".svg"
            />
            <div className="flex flex-col items-center">
              <div className="w-28 h-28 bg-slate-50 rounded-full flex items-center justify-center mb-10 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-700 group-hover:rotate-6 group-hover:scale-110">
                <FileUp className="w-14 h-14" />
              </div>
              <h3 className="text-3xl font-bold text-slate-800 tracking-tight">Import Artwork</h3>
              <p className="mt-4 text-slate-500 text-xl font-medium">Select or drag an SVG to begin decomposition</p>
              
              <div className="mt-10 flex gap-4 opacity-50 group-hover:opacity-100 transition-opacity">
                <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-full text-[10px] font-black uppercase tracking-widest text-slate-500">
                  <Monitor className="w-3 h-3" /> Exact Coordinates
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-full text-[10px] font-black uppercase tracking-widest text-slate-500">
                  <Grid className="w-3 h-3" /> Layer Sorting
                </div>
              </div>
            </div>
            {loading && (
              <div className="absolute inset-0 bg-white/95 backdrop-blur-xl flex items-center justify-center rounded-[3rem] z-20">
                <div className="flex flex-col items-center scale-110">
                  <div className="relative mb-8">
                    <Loader2 className="w-20 h-20 text-indigo-600 animate-spin" />
                    <Layers className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-indigo-600/50" />
                  </div>
                  <p className="font-black text-slate-900 uppercase tracking-[0.3em] text-sm animate-pulse">Decomposing Geometry</p>
                </div>
              </div>
            )}
          </div>
          {error && (
            <div className="mt-10 p-6 bg-red-50 border border-red-100 rounded-[2rem] text-red-600 flex items-start gap-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="p-2 bg-white rounded-xl shadow-sm">
                <Info className="w-6 h-6 flex-shrink-0" />
              </div>
              <div>
                <p className="text-lg font-bold">Analysis Error</p>
                <p className="text-sm opacity-80 mt-1 font-medium">{error}</p>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-10 animate-in fade-in zoom-in-95 duration-700">
          {/* Action Toolbar */}
          <div className="bg-white/90 backdrop-blur-2xl p-6 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-white flex flex-wrap items-center justify-between gap-10 sticky top-8 z-40">
            <div className="flex items-center gap-12">
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                  <Monitor className="w-3 h-3" /> Canvas Properties
                </span>
                <div className="flex items-center gap-5">
                  <span className="text-sm font-black text-slate-800 flex items-center gap-2.5 bg-slate-100 px-4 py-2 rounded-xl border border-slate-200/50">
                    <ImageIcon className="w-4 h-4 text-slate-400" /> {analysis.originalWidth} × {analysis.originalHeight}
                  </span>
                  <span className="text-sm font-black text-indigo-600 flex items-center gap-2.5 bg-indigo-50 px-4 py-2 rounded-xl border border-indigo-100/50">
                    <Layers className="w-4 h-4" /> {analysis.layers.length} Layers Found
                  </span>
                </div>
              </div>

              <div className="h-14 w-px bg-slate-100 hidden md:block" />

              <div className="flex flex-col">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Editor Preview</span>
                <div className="flex bg-slate-100 p-1.5 rounded-[1.25rem]">
                  {(['checker', 'white', 'black'] as BgMode[]).map((mode) => (
                    <button 
                      key={mode}
                      onClick={() => setBgMode(mode)}
                      className={`px-5 py-2.5 rounded-[0.9rem] transition-all font-black text-[10px] uppercase tracking-wider ${bgMode === mode ? 'bg-white shadow-xl text-slate-900' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-5">
              <div className="flex flex-col items-end">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Bundle Settings</span>
                <select 
                  value={batchFormat}
                  onChange={(e) => setBatchFormat(e.target.value as ExportFormat)}
                  className="bg-slate-100 border-none rounded-2xl text-[11px] font-black px-5 py-3 focus:ring-2 focus:ring-indigo-500 cursor-pointer appearance-none text-slate-700 pr-12 relative shadow-inner uppercase tracking-wider"
                  style={{ backgroundImage: 'none' }}
                >
                  <option value="svg">Export as SVG (Lossless)</option>
                  <option value="png">Export as PNG (Transparent)</option>
                  <option value="jpeg">Export as JPEG (Standard)</option>
                </select>
              </div>

              <button 
                onClick={clear}
                className="px-8 py-3 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all text-sm font-black"
              >
                Reset
              </button>
              
              <button 
                onClick={handleDownloadAll}
                disabled={processingExport}
                className="inline-flex items-center gap-3 px-12 py-4.5 bg-slate-900 text-white rounded-[1.5rem] text-sm font-black shadow-2xl hover:bg-indigo-600 hover:scale-[1.02] active:scale-95 transition-all duration-300 disabled:opacity-50"
              >
                {processingExport ? <Loader2 className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
                Download ZIP
              </button>
            </div>
          </div>

          {/* Layers Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
            {analysis.layers.map((layer, idx) => (
              <div 
                key={layer.id + idx}
                className="bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden group hover:shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] transition-all duration-500 flex flex-col"
              >
                {/* Preview Box */}
                <div className={`aspect-square relative p-14 flex items-center justify-center border-b border-slate-50 transition-colors duration-700 ${getBgClass()}`}>
                  <img 
                    src={layer.thumbnail} 
                    alt={layer.name}
                    className="max-w-full max-h-full drop-shadow-2xl transition-transform group-hover:scale-125 duration-1000 ease-out"
                  />
                  
                  {/* Quick Actions Overlay */}
                  <div className="absolute top-5 right-5 flex flex-col gap-3 opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0 transition-all duration-500">
                    <button 
                      onClick={() => copyToClipboard(layer.content, layer.id)}
                      className="p-3.5 bg-white/95 backdrop-blur-md shadow-2xl rounded-2xl hover:bg-white text-slate-600 hover:text-indigo-600 transition-all scale-90 group-hover:scale-100"
                      title="Copy SVG"
                    >
                      {copyStatus === layer.id ? <Check className="w-5 h-5 text-emerald-500" /> : <Copy className="w-5 h-5" />}
                    </button>
                  </div>

                  {/* Visual ID Badge */}
                  <div className="absolute bottom-5 left-5 bg-slate-900 text-white px-3 py-1 rounded-full text-[9px] font-black tracking-widest border border-white/20 shadow-xl opacity-80 group-hover:opacity-100 transition-opacity">
                    LAYER {analysis.layers.length - idx}
                  </div>
                </div>

                {/* Details */}
                <div className="p-8 flex flex-col flex-1">
                  <div className="flex items-center gap-3 mb-5">
                    <input 
                      type="text" 
                      value={layer.name}
                      onChange={(e) => updateLayerName(idx, e.target.value)}
                      className="text-lg font-black text-slate-900 bg-transparent border-b-2 border-transparent hover:border-slate-100 focus:border-indigo-500 focus:outline-none w-full truncate py-1.5 transition-all"
                      placeholder="Untitled Layer"
                    />
                  </div>
                  
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex gap-2.5">
                      <span className="text-[9px] font-black px-3 py-1.5 rounded-xl uppercase tracking-widest bg-slate-100 text-slate-500 border border-slate-200/50">
                        {layer.type}
                      </span>
                      <span className="text-[9px] font-black px-3 py-1.5 rounded-xl uppercase tracking-widest bg-emerald-50 text-emerald-600 border border-emerald-100/50">
                        Nodes: {layer.elementCount}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 font-mono">
                      {(layer.content.length / 1024).toFixed(1)} KB
                    </span>
                  </div>

                  {/* Multi-Format Export Controls */}
                  <div className="mt-auto flex flex-col gap-3">
                    <div className="grid grid-cols-2 gap-3">
                      <button 
                        onClick={() => downloadLayer(layer, 'png')}
                        className="flex items-center justify-center gap-2 py-3.5 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-600 transition-all border border-transparent hover:border-indigo-100"
                      >
                        PNG
                      </button>
                      <button 
                        onClick={() => downloadLayer(layer, 'jpeg')}
                        className="flex items-center justify-center gap-2 py-3.5 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-600 transition-all border border-transparent hover:border-indigo-100"
                      >
                        JPG
                      </button>
                    </div>
                    <button 
                      onClick={() => downloadLayer(layer, 'svg')}
                      className="flex items-center justify-center gap-3 py-4.5 bg-slate-900 hover:bg-indigo-600 rounded-[1.25rem] text-xs font-black uppercase tracking-widest text-white transition-all shadow-xl active:scale-95"
                    >
                      <Download className="w-4 h-4" />
                      Download SVG
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-32 py-20 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-10 text-slate-400">
        <div className="flex items-center gap-6">
          <div className="p-3 bg-slate-50 rounded-2xl shadow-inner border border-slate-100">
            <Layers className="w-8 h-8 opacity-20" />
          </div>
          <div>
            <p className="text-base font-black tracking-tight text-slate-900">SVG DECOMPOSER ENGINE <span className="text-xs text-indigo-500 ml-1">v2.1 PRO</span></p>
            <p className="text-sm font-medium">Coordinate-Aware Vector Extraction System</p>
          </div>
        </div>
        <div className="flex items-center gap-10 text-[9px] font-black uppercase tracking-[0.25em]">
          <span className="flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-full border border-slate-100">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Vector Accurate
          </span>
          <span className="flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-full border border-slate-100">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Layered Logic
          </span>
          <span className="flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-full border border-slate-100">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Batch Export
          </span>
        </div>
      </footer>
    </div>
  );
}
