import { useState, useRef, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { MapView } from './components/Map';
import { ElevationProfile } from './components/ElevationProfile';
import { RouteData, Coordinate } from './types';
import { Route } from 'lucide-react';

export default function App() {
  const [routeData, setRouteData] = useState<RouteData | null>(null);
  const [trackedPath, setTrackedPath] = useState<Coordinate[]>([]);
  const [isTracking, setIsTracking] = useState(false);
  const watchIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (isTracking) {
      if ('geolocation' in navigator) {
        watchIdRef.current = navigator.geolocation.watchPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            setTrackedPath(prev => [...prev, { lat: latitude, lng: longitude }]);
          },
          (error) => {
            console.error('Error tracking location:', error);
          },
          { enableHighAccuracy: true, maximumAge: 10000, timeout: 5000 }
        );
      } else {
        alert('Geolocation is not supported by your browser.');
        setIsTracking(false);
      }
    } else {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    }

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [isTracking]);

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
      <nav className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 shadow-sm z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center">
            <Route className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-lg font-bold tracking-tight text-slate-800">
            TRAIL-TRACKER <span className="font-normal text-slate-400">v2.4</span>
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsTracking(!isTracking)}
            className={`px-4 py-2 text-sm font-semibold rounded-md shadow-sm transition-colors ${
              isTracking 
                ? 'bg-rose-500 text-white hover:bg-rose-600' 
                : 'bg-emerald-500 text-white hover:bg-emerald-600'
            }`}
          >
            {isTracking ? 'Stop Live GPS' : 'Start Live GPS'}
          </button>
        </div>
      </nav>

      <div className="flex flex-1 overflow-hidden">
        <Sidebar routeData={routeData} onRouteData={setRouteData} />
        <main className="flex-1 flex flex-col p-6 bg-slate-100 gap-6">
          <div className="flex-1 bg-white rounded-xl shadow-lg border border-slate-200 relative overflow-hidden ring-1 ring-black/5 z-0">
            {/* We merge trackedPath straight into RouteData path or draw it additionally */}
            <MapView routeData={routeData} trackedPath={trackedPath} />
          </div>
          <ElevationProfile routeData={routeData} />
        </main>
      </div>
    </div>
  );
}
