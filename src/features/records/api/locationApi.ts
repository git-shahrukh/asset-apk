import axios from 'axios';
import { Platform } from 'react-native';

const GEOCODER_URL = 'https://nominatim.openstreetmap.org';

// Nominatim blocks a phone's default User-Agent, so the app names itself. Browsers send their own.
const GEOCODER_HEADERS =
  Platform.OS === 'web' ? undefined : { 'User-Agent': 'AssetManagement/1.0 (com.endureva.assetapp)' };

// Pin position → address. Uses plain axios, not the authenticated API client.
export async function reverseGeocode(lat: number, lng: number): Promise<string | null> {
  const { data } = await axios.get(`${GEOCODER_URL}/reverse`, {
    params: { format: 'jsonv2', lat, lon: lng },
    headers: GEOCODER_HEADERS,
  });
  return data.display_name ?? null;
}

// Typed location → pin position.
export async function searchPlace(query: string): Promise<{ lat: number; lng: number } | null> {
  const { data } = await axios.get(`${GEOCODER_URL}/search`, {
    params: { format: 'jsonv2', limit: 1, q: query },
    headers: GEOCODER_HEADERS,
  });
  return data[0] ? { lat: Number(data[0].lat), lng: Number(data[0].lon) } : null;
}

export interface PlaceSuggestion { label: string; lat: number; lng: number }

export async function suggestPlaces(query: string, signal?: AbortSignal): Promise<PlaceSuggestion[]> {
  const url = `https://photon.komoot.io/api/?limit=5&q=${encodeURIComponent(query)}`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error('Suggestions failed');
  const json = await res.json();

  return (json.features ?? []).map((f: any) => {
    const p = f.properties ?? {};
    const label = [p.name, p.street, p.district, p.city, p.state, p.country]
      .filter((part, i, all) => part && all.indexOf(part) === i)   // drop empty and duplicate parts
      .join(', ');
    const [lng, lat] = f.geometry.coordinates;                      // GeoJSON order is [lng, lat]
    return { label, lat, lng };
  });
}
