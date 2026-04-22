import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { RouteData } from '../types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

function triggerDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportToJson(data: any, filename: string) {
  triggerDownload(JSON.stringify(data, null, 2), filename, 'application/json');
}

export function exportToCsv(data: RouteData, filename: string) {
  const headers = ['Type', 'Description', 'Latitude', 'Longitude'];
  const rows = data.features.map(f => [
    f.type,
    `"${f.description.replace(/"/g, '""')}"`,
    f.coordinate.lat,
    f.coordinate.lng
  ]);
  
  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\\n');
  triggerDownload(csvContent, filename, 'text/csv');
}

export function exportToGpx(data: RouteData, filename: string) {
  let gpx = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="TrailTracker AI" xmlns="http://www.topografix.com/GPX/1/1">
<metadata>
  <name>TrailTracker AI Route</name>
</metadata>
`;

  // Add Waypoints for features
  data.features.forEach(f => {
    gpx += `  <wpt lat="${f.coordinate.lat}" lon="${f.coordinate.lng}">\n`;
    gpx += `    <name>${f.type}</name>\n`;
    gpx += `    <desc>${f.description}</desc>\n`;
    gpx += `  </wpt>\n`;
  });

  // Add Track
  gpx += `  <trk>\n    <name>Planned Path</name>\n    <trkseg>\n`;
  data.path.forEach(p => {
    gpx += `      <trkpt lat="${p.lat}" lon="${p.lng}"></trkpt>\n`;
  });
  gpx += `    </trkseg>\n  </trk>\n</gpx>`;

  triggerDownload(gpx, filename, 'application/gpx+xml');
}
