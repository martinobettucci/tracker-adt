export interface Coordinate {
  lat: number;
  lng: number;
}

export type FeatureType = 'passage' | 'pause' | 'ascent' | 'descent' | 'river' | 'road_crossing' | 'none';

export interface RouteFeature {
  id: number;
  type: FeatureType;
  description: string;
  coordinate: Coordinate;
}

export interface ElevationPoint {
  distance: number; // cumulative distance in km
  elevation: number; // elevation in meters
  isFeature?: boolean; // Whether a feature overlaps here
  featureType?: FeatureType;
}

export interface RouteData {
  path: Coordinate[];
  features: RouteFeature[];
  distance: number;
  duration: number;
  elevationProfile?: ElevationPoint[];
}
