import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, ReferenceDot } from 'recharts';
import { RouteData } from '../types';

interface ElevationProfileProps {
  routeData: RouteData | null;
}

export function ElevationProfile({ routeData }: ElevationProfileProps) {
  if (!routeData || !routeData.elevationProfile || routeData.elevationProfile.length === 0) {
    return (
      <div className="h-48 bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex flex-col items-center justify-center text-slate-400">
        <p className="text-sm">No elevation profile generated yet.</p>
      </div>
    );
  }

  const data = routeData.elevationProfile;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const dataPoint = payload[0].payload;
      return (
        <div className="bg-white/90 backdrop-blur border border-slate-200 p-2 rounded shadow-sm text-xs">
          <p className="font-semibold text-slate-700">{`Distance: ${label} km`}</p>
          <p className="text-indigo-600 font-mono">{`Elevation: ${dataPoint.elevation} m`}</p>
          {dataPoint.featureType && (
            <p className="text-amber-600 font-bold uppercase mt-1">
              • Significant {dataPoint.featureType}
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-48 bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex flex-col z-10 shrink-0">
      <div className="flex justify-between items-center mb-2 shrink-0">
        <h3 className="text-xs font-bold uppercase text-slate-500 tracking-wider">Elevation Profile</h3>
        <div className="flex gap-3">
          <div className="text-[10px] flex items-center gap-1 font-medium text-slate-600">
            <span className="w-2 h-2 bg-indigo-200 rounded-sm"></span> Elevation (m)
          </div>
          <div className="text-[10px] flex items-center gap-1 font-medium text-slate-600">
            <span className="w-2 h-2 bg-amber-500 rounded-full"></span> Substantial Climb/Drop
          </div>
        </div>
      </div>
      <div className="flex-1 w-full h-full min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorElevation" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#818cf8" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#818cf8" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <XAxis 
              dataKey="distance" 
              tick={{ fontSize: 10, fill: '#64748b' }} 
              axisLine={{ stroke: '#cbd5e1' }}
              tickLine={false}
              tickFormatter={(val) => `${val}km`}
            />
            <YAxis 
              tick={{ fontSize: 10, fill: '#64748b' }} 
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area 
              type="monotone" 
              dataKey="elevation" 
              stroke="#4f46e5" 
              strokeWidth={2}
              fillOpacity={1} 
              fill="url(#colorElevation)" 
            />
            {data.map((entry, index) => {
              if (entry.isFeature) {
                return (
                  <ReferenceDot 
                    key={`dot-${index}`}
                    x={entry.distance} 
                    y={entry.elevation} 
                    r={4} 
                    fill="#f59e0b" 
                    stroke="#fff"
                    strokeWidth={2}
                  />
                );
              }
              return null;
            })}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
