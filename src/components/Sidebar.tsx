import { useState } from 'react';
import { Search, Loader2, Download, Route, MapPin, Mountain, ArrowDown, Footprints, Droplets, CarFront, Coffee } from 'lucide-react';
import { FeatureType, RouteData } from '../types';
import { exportToJson, exportToCsv, exportToGpx } from '../lib/utils';
import { fetchRouteData } from '../services/routeService';

const FeatureTypeIcons: Record<FeatureType, React.ReactNode> = {
  passage: <Footprints className="w-4 h-4 text-indigo-500" />,
  pause: <Coffee className="w-4 h-4 text-emerald-500" />,
  ascent: <Mountain className="w-4 h-4 text-orange-500" />,
  descent: <ArrowDown className="w-4 h-4 text-amber-500" />,
  river: <Droplets className="w-4 h-4 text-cyan-500" />,
  road_crossing: <CarFront className="w-4 h-4 text-slate-600" />,
  none: <MapPin className="w-4 h-4 text-slate-300" />,
};

interface SidebarProps {
  routeData: RouteData | null;
  onRouteData: (data: RouteData | null) => void;
}

export function Sidebar({ routeData, onRouteData }: SidebarProps) {
  const [start, setStart] = useState('Colosseum, Rome');
  const [end, setEnd] = useState('Pantheon, Rome');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!start || !end) return;
    
    setLoading(true);
    setError(null);
    try {
      const data = await fetchRouteData(start, end);
      onRouteData(data);
    } catch (err: any) {
      setError(err.message || 'Failed to analyze route');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (!routeData) return;
    exportToJson(routeData, 'trail_data.json');
  };

  return (
    <aside className="w-80 bg-white border-r border-slate-200 flex flex-col p-6 gap-6 shrink-0 shadow-sm z-10 overflow-y-auto">
      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-3">Route Parameters</label>
        <div className="space-y-3">
          <div className="relative">
            <span className="absolute left-3 top-3 w-2 h-2 rounded-full bg-emerald-500 mt-[2px]"></span>
            <input 
              type="text" 
              value={start}
              onChange={e => setStart(e.target.value)}
              placeholder="e.g. Colosseum, Rome"
              className="w-full pl-8 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="relative">
            <span className="absolute left-3 top-3 w-2 h-2 rounded-full bg-rose-500 mt-[2px]"></span>
            <input 
              type="text" 
              value={end}
              onChange={e => setEnd(e.target.value)}
              placeholder="e.g. Pantheon, Rome"
              className="w-full pl-8 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
        </div>

        <button
          onClick={handleAnalyze}
          disabled={loading || !start || !end}
          className="w-full mt-4 bg-slate-800 text-white py-2 rounded-lg text-sm font-medium hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          {loading ? 'Analyzing...' : 'Generate Analysis'}
        </button>
        
        {error && <p className="text-rose-500 text-xs mt-2">{error}</p>}
      </div>

      <div className="flex-1 flex flex-col gap-4">
        {!routeData && !loading && (
          <div className="text-center text-slate-400 mt-6">
            <MapPin className="w-10 h-10 mx-auto mb-3 text-slate-300" />
            <p className="text-sm">Enter points to extract features.</p>
          </div>
        )}

        {routeData && (
          <>
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">Extraction Summary</label>
                <div className="relative group">
                  <button 
                    className="px-3 py-1 bg-indigo-600 text-white rounded shadow-sm text-xs font-semibold hover:bg-indigo-700 transition-colors flex items-center gap-1"
                    title="Export Dataset"
                  >
                    <Download className="w-3 h-3" /> Export
                  </button>
                  <div className="absolute right-0 mt-1 w-32 bg-white border border-slate-200 rounded shadow-lg hidden group-hover:block z-50">
                     <button onClick={() => exportToJson(routeData, 'route.json')} className="w-full text-left px-4 py-2 text-xs hover:bg-slate-50 text-slate-700 border-b border-slate-100">JSON</button>
                     <button onClick={() => exportToCsv(routeData, 'route.csv')} className="w-full text-left px-4 py-2 text-xs hover:bg-slate-50 text-slate-700 border-b border-slate-100">CSV</button>
                     <button onClick={() => exportToGpx(routeData, 'route.gpx')} className="w-full text-left px-4 py-2 text-xs hover:bg-slate-50 text-slate-700">GPX</button>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <div className="text-xs text-slate-400">Distance</div>
                  <div className="text-lg font-bold text-slate-700 font-mono">{(routeData.distance / 1000).toFixed(2)}km</div>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <div className="text-xs text-slate-400">Duration</div>
                  <div className="text-lg font-bold text-slate-700 font-mono">{Math.round(routeData.duration / 60)}m</div>
                </div>
              </div>

              <div className="space-y-3">
                {routeData.features.length === 0 ? (
                  <p className="text-sm text-slate-500 italic">No features extracted.</p>
                ) : (
                  <div className="flex flex-col space-y-2 mt-4">
                    {routeData.features.map((feature, i) => (
                      <div key={i} className="flex justify-between items-center text-sm border-b border-slate-100 pb-2 last:border-0">
                        <div className="flex items-center gap-2">
                          {FeatureTypeIcons[feature.type] || FeatureTypeIcons.none}
                          <span className="text-slate-600 font-medium capitalize">{feature.type.replace('_', ' ')}</span>
                        </div>
                        <span className="text-xs text-slate-500 truncate max-w-[140px]" title={feature.description}>
                          {feature.description}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
