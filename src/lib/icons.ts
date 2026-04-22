import L from 'leaflet';

export const FeatureIcons: Record<string, L.DivIcon> = {
  start: L.divIcon({
    html: `<div class="bg-emerald-500 text-white rounded-full w-6 h-6 flex items-center justify-center border-2 border-white shadow-md">S</div>`,
    className: '',
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  }),
  end: L.divIcon({
    html: `<div class="bg-rose-500 text-white rounded-full w-6 h-6 flex items-center justify-center border-2 border-white shadow-md">E</div>`,
    className: '',
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  }),
  passage: L.divIcon({
    html: `<div class="bg-indigo-500 rounded-full w-4 h-4 border-2 border-white shadow-sm"></div>`,
    className: '',
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  }),
  pause: L.divIcon({
    html: `<div class="bg-emerald-500 rounded-full w-4 h-4 border-2 border-white shadow-sm"></div>`,
    className: '',
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  }),
  ascent: L.divIcon({
    html: `<div class="bg-orange-500 rounded-full w-4 h-4 border-2 border-white shadow-sm"></div>`,
    className: '',
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  }),
  descent: L.divIcon({
    html: `<div class="bg-amber-500 rounded-full w-4 h-4 border-2 border-white shadow-sm"></div>`,
    className: '',
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  }),
  river: L.divIcon({
    html: `<div class="bg-cyan-500 rounded-full w-4 h-4 border-2 border-white shadow-sm"></div>`,
    className: '',
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  }),
  road_crossing: L.divIcon({
    html: `<div class="bg-slate-600 rounded-full w-4 h-4 border-2 border-white shadow-sm"></div>`,
    className: '',
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  }),
  none: L.divIcon({
    html: `<div class="bg-slate-300 rounded-full w-3 h-3 border-2 border-white shadow-sm"></div>`,
    className: '',
    iconSize: [12, 12],
    iconAnchor: [6, 6],
  }),
};
