import { Coordinate, RouteData } from '../types';
import { extractFeaturesFromSteps } from './geminiService';

async function geocode(address: string): Promise<Coordinate> {
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`;
  const res = await fetch(url);
  const data = await res.json();
  if (!data || data.length === 0) {
    throw new Error(`Could not find coordinates for: ${address}`);
  }
  return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
}

function decodePolyline(encoded: string): Coordinate[] {
  // Simple polyline decoder compatible with OSRM (precision 5)
  let points: Coordinate[] = [];
  let index = 0, len = encoded.length;
  let lat = 0, lng = 0;

  while (index < len) {
    let b, shift = 0, result = 0;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const dlat = ((result & 1) ? ~(result >> 1) : (result >> 1));
    lat += dlat;

    shift = 0;
    result = 0;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const dlng = ((result & 1) ? ~(result >> 1) : (result >> 1));
    lng += dlng;

    points.push({ lat: lat / 1e5, lng: lng / 1e5 });
  }
  return points;
}

export async function fetchRouteData(startAddr: string, endAddr: string): Promise<RouteData> {
  const start = await geocode(startAddr);
  const end = await geocode(endAddr);

  const osrmUrl = `https://router.project-osrm.org/route/v1/foot/${start.lng},${start.lat};${end.lng},${end.lat}?overview=full&steps=true`;
  const res = await fetch(osrmUrl);
  const data = await res.json();

  if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
    throw new Error('Failed to find a route.');
  }

  const route = data.routes[0];
  const path = decodePolyline(route.geometry);
  
  // Extract steps
  let osrmSteps: any[] = [];
  if (route.legs && route.legs.length > 0) {
    osrmSteps = route.legs[0].steps.map((s: any) => ({
      instruction: s.name ? `Proceed on ${s.name}` : 'Continue', // simplified maneuver
      distance: s.distance,
      location: s.maneuver.location // [lng, lat]
    }));
  }

  const features = await extractFeaturesFromSteps(osrmSteps, path);

  // Generate Elevation Profile
  let elevationProfile: ElevationPoint[] = [];
  if (path.length > 0) {
    // Determine ~100 points for the elevation chart to avoid giant request URIs
    const sampleSize = Math.min(100, path.length);
    const stepInterval = Math.max(1, Math.floor(path.length / sampleSize));
    
    // Calculate Haversine distance iteratively to assign an X axis distance
    const getDistanceFromLatLngInKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
      var R = 6371; // Radius of the earth in km
      var dLat = (lat2 - lat1) * Math.PI / 180;
      var dLon = (lon2 - lon1) * Math.PI / 180;
      var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
          Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
          Math.sin(dLon / 2) * Math.sin(dLon / 2);
      var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return R * c;
    };

    const sampledPoints = [];
    let cumulativeDistance = 0;
    
    for (let i = 0; i < path.length; i += stepInterval) {
      if (i > 0) {
        cumulativeDistance += getDistanceFromLatLngInKm(
          path[i - stepInterval].lat, path[i - stepInterval].lng,
          path[i].lat, path[i].lng
        );
      }
      sampledPoints.push({
        coord: path[i],
        distance: Number(cumulativeDistance.toFixed(2))
      });
    }

    try {
      const lats = sampledPoints.map(p => p.coord.lat).join(',');
      const lngs = sampledPoints.map(p => p.coord.lng).join(',');
      const meteoUrl = `https://api.open-meteo.com/v1/elevation?latitude=${lats}&longitude=${lngs}`;
      const meteoRes = await fetch(meteoUrl);
      const meteoData = await meteoRes.json();

      if (meteoData.elevation) {
        elevationProfile = sampledPoints.map((sp, idx) => {
          const ele = meteoData.elevation[idx] || 0;
          
          // Check if there is an ascent/descent feature nearby the current distance
          let nodeFeature = undefined;
          let nodeType = undefined;

          // Find a feature close to this coordinate to mark on graph
          const nearbyFeature = features.find(f => {
            if (f.type !== 'ascent' && f.type !== 'descent') return false;
            const dist = getDistanceFromLatLngInKm(f.coordinate.lat, f.coordinate.lng, sp.coord.lat, sp.coord.lng);
            return dist < 0.2; // Within 200 meters
          });

          if (nearbyFeature) {
            nodeFeature = true;
            nodeType = nearbyFeature.type;
          }

          return {
            distance: sp.distance,
            elevation: ele,
            isFeature: nodeFeature,
            featureType: nodeType
          };
        });
      }
    } catch (e) {
      console.warn("Failed to fetch elevation data", e);
    }
  }

  return {
    path,
    distance: route.distance, // in meters
    duration: route.duration, // in seconds
    features,
    elevationProfile
  };
}
