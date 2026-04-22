import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap, CircleMarker } from 'react-leaflet';
import { RouteData, Coordinate } from '../types';
import { FeatureIcons } from '../lib/icons';
import 'leaflet/dist/leaflet.css';

interface MapViewProps {
  routeData: RouteData | null;
  trackedPath?: Coordinate[];
}

// Component to dynamically fit bounds when route updates
function MapBounds({ routeData, trackedPath }: { routeData: RouteData | null, trackedPath?: Coordinate[] }) {
  const map = useMap();
  
  useEffect(() => {
    let bounds: [number, number][] = [];
    if (routeData && routeData.path.length > 0) {
      bounds = bounds.concat(routeData.path.map(p => [p.lat, p.lng] as [number, number]));
    }
    if (trackedPath && trackedPath.length > 0) {
      bounds = bounds.concat(trackedPath.map(p => [p.lat, p.lng] as [number, number]));
    }

    if (bounds.length > 0) {
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [routeData, trackedPath, map]);

  return null;
}

export function MapView({ routeData, trackedPath = [] }: MapViewProps) {
  const defaultCenter = { lat: 41.9028, lng: 12.4964 }; // Rome default

  return (
    <div className="w-full h-full relative z-0">
      <MapContainer 
        center={defaultCenter} 
        zoom={13} 
        zoomControl={false}
        className="w-full h-full absolute inset-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        
        {routeData && (
          <>
            <Polyline 
              positions={routeData.path.map(p => [p.lat, p.lng])} 
              color="#3b82f6" 
              weight={5} 
              opacity={0.7}
            />
            
            {/* Start and End Markers */}
            {routeData.path.length > 0 && (
              <>
                <Marker 
                  position={[routeData.path[0].lat, routeData.path[0].lng]}
                  icon={FeatureIcons.start}
                >
                  <Popup>Starting Point</Popup>
                </Marker>
                <Marker 
                  position={[routeData.path[routeData.path.length - 1].lat, routeData.path[routeData.path.length - 1].lng]}
                  icon={FeatureIcons.end}
                >
                  <Popup>Arrival Point</Popup>
                </Marker>
              </>
            )}

            {/* Extracted Features */}
            {routeData.features.map((feature, idx) => {
              const icon = FeatureIcons[feature.type] || FeatureIcons.none;
              return (
                <Marker 
                  key={`feature-${idx}`} 
                  position={[feature.coordinate.lat, feature.coordinate.lng]}
                  icon={icon}
                >
                  <Popup>
                    <div className="font-semibold capitalize text-gray-800">{feature.type.replace('_', ' ')}</div>
                    <div className="text-sm text-gray-600 mt-1">{feature.description}</div>
                  </Popup>
                </Marker>
              );
            })}
          </>
        )}

        {/* Live Tracked Path */}
        {trackedPath.length > 0 && (
          <>
            <Polyline 
              positions={trackedPath.map(p => [p.lat, p.lng])} 
              color="#10b981" 
              weight={4} 
              opacity={0.9}
              dashArray="5, 10"
            />
            {/* Current Position Marker */}
            <CircleMarker 
              center={[trackedPath[trackedPath.length - 1].lat, trackedPath[trackedPath.length - 1].lng]} 
              radius={8}
              fillColor="#10b981"
              color="#ffffff"
              weight={2}
              fillOpacity={1}
            >
              <Popup>Your Location</Popup>
            </CircleMarker>
          </>
        )}

        <MapBounds routeData={routeData} trackedPath={trackedPath} />
      </MapContainer>
    </div>
  );
}
