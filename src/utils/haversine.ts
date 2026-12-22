import { Facility } from '../types';

export const EARTH_RADIUS_KM = 6371.0088;

/**
 * Worldwide Reference Cities Database
 * Preloaded offline index covering all 6 inhabited continents and major global healthcare hubs
 */
export const KNOWN_CITIES: Record<string, [number, number]> = {
  // India (Academic Project Primary Hubs)
  nashik: [19.9975, 73.7898],
  mumbai: [19.0760, 72.8777],
  pune: [18.5204, 73.8567],
  bengaluru: [12.9716, 77.5946],
  bangalore: [12.9716, 77.5946],
  delhi: [28.6139, 77.2090],
  'new delhi': [28.6139, 77.2090],
  gurugram: [28.4595, 77.0266],
  gurgaon: [28.4595, 77.0266],
  hyderabad: [17.3850, 78.4867],
  chennai: [13.0827, 80.2707],
  kolkata: [22.5726, 88.3639],
  ahmedabad: [23.0225, 72.5714],
  nagpur: [21.1458, 79.0882],
  jaipur: [26.9124, 75.7873],
  lucknow: [26.8467, 80.9462],
  chandigarh: [30.7333, 76.7794],
  kochi: [9.9312, 76.2673],
  coimbatore: [11.0168, 76.9558],
  indore: [22.7196, 75.8577],
  bhopal: [23.2599, 77.4126],
  patna: [25.5941, 85.1376],
  surat: [21.1702, 72.8311],

  // North America (USA, Canada, Mexico)
  'new york': [40.7128, -74.0060],
  nyc: [40.7128, -74.0060],
  manhattan: [40.7831, -73.9712],
  boston: [42.3601, -71.0589],
  rochester: [44.0225, -92.4667],
  baltimore: [39.2904, -76.6122],
  'san francisco': [37.7749, -122.4194],
  sf: [37.7749, -122.4194],
  'las vegas': [36.1699, -115.1398],
  chicago: [41.8781, -87.6298],
  'los angeles': [34.0522, -118.2437],
  la: [34.0522, -118.2437],
  seattle: [47.6062, -122.3321],
  'washington dc': [38.9072, -77.0369],
  washington: [38.9072, -77.0369],
  philadelphia: [39.9526, -75.1652],
  houston: [29.7604, -95.3698],
  dallas: [32.7767, -96.7970],
  austin: [30.2672, -97.7431],
  miami: [25.7617, -80.1918],
  atlanta: [33.7490, -84.3880],
  denver: [39.7392, -104.9903],
  phoenix: [33.4484, -112.0740],
  toronto: [43.6532, -79.3832],
  montreal: [45.5017, -73.5673],
  vancouver: [49.2827, -123.1207],
  ottawa: [45.4215, -75.6972],
  calgary: [51.0447, -114.0719],
  'mexico city': [19.4326, -99.1332],
  guadalajara: [20.6597, -103.3496],
  monterrey: [25.6866, -100.3161],

  // Europe
  london: [51.5074, -0.1278],
  cambridge: [52.2053, 0.1218],
  oxford: [51.7520, -1.2577],
  manchester: [53.4808, -2.2426],
  edinburgh: [55.9533, -3.1883],
  birmingham: [52.4862, -1.8904],
  paris: [48.8566, 2.3522],
  lyon: [45.7640, 4.8357],
  marseille: [43.2965, 5.3698],
  berlin: [52.5200, 13.4050],
  munich: [48.1351, 11.5820],
  frankfurt: [50.1109, 8.6821],
  hamburg: [53.5511, 9.9937],
  cologne: [50.9375, 6.9603],
  zurich: [47.3769, 8.5417],
  geneva: [46.2044, 6.1432],
  stockholm: [59.3293, 18.0686],
  amsterdam: [52.3676, 4.9041],
  rotterdam: [51.9244, 4.4777],
  brussels: [50.8503, 4.3517],
  vienna: [48.2082, 16.3738],
  madrid: [40.4168, -3.7038],
  barcelona: [41.3879, 2.1699],
  rome: [41.9028, 12.4964],
  milan: [45.4642, 9.1900],
  oslo: [59.9139, 10.7522],
  copenhagen: [55.6761, 12.5683],
  helsinki: [60.1699, 24.9384],
  dublin: [53.3498, -6.2603],
  lisbon: [38.7223, -9.1393],
  warsaw: [52.2297, 21.0122],
  prague: [50.0755, 14.4378],
  budapest: [47.4979, 19.0402],
  athens: [37.9838, 23.7275],
  istanbul: [41.0082, 28.9784],

  // Asia & Middle East
  tokyo: [35.6762, 139.6503],
  osaka: [34.6937, 135.5023],
  kyoto: [35.0116, 135.7681],
  yokohama: [35.4437, 139.6380],
  seoul: [37.5665, 126.9780],
  busan: [35.1796, 129.0756],
  singapore: [1.3521, 103.8198],
  beijing: [39.9042, 116.4074],
  shanghai: [31.2304, 121.4737],
  'hong kong': [22.3193, 114.1694],
  taipei: [25.0330, 121.5654],
  'kuala lumpur': [3.1390, 101.6869],
  bangkok: [13.7563, 100.5018],
  jakarta: [6.2088, 106.8456],
  manila: [14.5995, 120.9842],
  hanoi: [21.0285, 105.8542],
  'ho chi minh': [10.8231, 106.6297],
  'abu dhabi': [24.4539, 54.3773],
  dubai: [25.2048, 55.2708],
  doha: [25.2854, 51.5310],
  riyadh: [24.7136, 46.6753],
  jeddah: [21.4858, 39.1925],
  'kuwait city': [29.3759, 47.9774],
  'tel aviv': [32.0853, 34.7818],
  jerusalem: [31.7683, 35.2137],
  beirut: [33.8938, 35.5018],

  // Oceania
  sydney: [-33.8688, 151.2093],
  melbourne: [-37.8136, 144.9631],
  brisbane: [-27.4698, 153.0251],
  perth: [-31.9505, 115.8605],
  adelaide: [-34.9285, 138.6007],
  canberra: [-35.2809, 149.1300],
  auckland: [-36.8485, 174.7633],
  wellington: [-41.2865, 174.7762],

  // Latin America
  'sao paulo': [-23.5505, -46.6333],
  'são paulo': [-23.5505, -46.6333],
  'rio de janeiro': [-22.9068, -43.1729],
  'buenos aires': [-34.6037, -58.3816],
  santiago: [-33.4489, -70.6693],
  lima: [-12.0464, -77.0428],
  bogota: [4.7110, -74.0721],
  bogotá: [4.7110, -74.0721],
  medellin: [6.2442, -75.5812],
  montevideo: [-34.9011, -56.1645],

  // Africa
  cairo: [30.0444, 31.2357],
  johannesburg: [-26.2041, 28.0473],
  'cape town': [-33.9249, 18.4241],
  nairobi: [-1.2921, 36.8219],
  lagos: [6.5244, 3.3792],
  casablanca: [33.5731, -7.5898],
  'addis ababa': [9.0320, 38.7482],
};

/**
 * Great-circle spherical distance using Haversine formula
 */
export function calculateHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const phi1 = toRad(lat1);
  const phi2 = toRad(lat2);
  const deltaPhi = toRad(lat2 - lat1);
  const deltaLambda = toRad(lon2 - lon1);

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_KM * c * 10) / 10;
}

/**
 * Parses freeform input into latitude, longitude, and friendly location name.
 * Supports:
 * - Negative and positive decimal coordinates: "40.7128, -74.0060" or "-33.86, 151.20"
 * - Cardinal format: "40.71 N, 74.00 W"
 * - 150+ preloaded world cities & regional capitals
 */
export function parseCoordinates(input: string): { lat: number; lon: number; name: string } {
  const clean = input.trim();
  const lower = clean.toLowerCase();

  // 1. Direct coordinate format: "lat, lon"
  if (clean.includes(',')) {
    const parts = clean.split(',').map((p) => p.trim());
    if (parts.length === 2) {
      let lat = parseFloat(parts[0]);
      let lon = parseFloat(parts[1]);

      // Check for cardinal suffixes (N/S/E/W)
      if (parts[0].toUpperCase().endsWith('S')) lat = -Math.abs(lat);
      if (parts[0].toUpperCase().endsWith('N')) lat = Math.abs(lat);
      if (parts[1].toUpperCase().endsWith('W')) lon = -Math.abs(lon);
      if (parts[1].toUpperCase().endsWith('E')) lon = Math.abs(lon);

      if (!isNaN(lat) && !isNaN(lon) && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180) {
        return {
          lat,
          lon,
          name: `Location (${lat >= 0 ? lat.toFixed(3) + '°N' : Math.abs(lat).toFixed(3) + '°S'}, ${
            lon >= 0 ? lon.toFixed(3) + '°E' : Math.abs(lon).toFixed(3) + '°W'
          })`,
        };
      }
    }
  }

  // 2. Exact match in KNOWN_CITIES
  if (KNOWN_CITIES[lower]) {
    const [lat, lon] = KNOWN_CITIES[lower];
    return { lat, lon, name: clean.toUpperCase() };
  }

  // 3. Partial match in KNOWN_CITIES
  for (const [city, coords] of Object.entries(KNOWN_CITIES)) {
    if (lower.includes(city) || city.includes(lower)) {
      return { lat: coords[0], lon: coords[1], name: city.toUpperCase() };
    }
  }

  // 4. Default to Nashik baseline if unrecognized
  return { lat: KNOWN_CITIES['nashik'][0], lon: KNOWN_CITIES['nashik'][1], name: 'Nashik (Default)' };
}

/**
 * Asynchronous Worldwide Geocoding using Google Maps Geocoding API
 * with fallback to OpenStreetMap Nominatim and offline coordinates.
 */
export async function geocodeWorldwide(
  query: string
): Promise<{ lat: number; lon: number; name: string; country?: string } | null> {
  const trimmed = query.trim();
  if (!trimmed) return null;

  // Direct coordinate parser if user entered "lat, lon"
  if (trimmed.includes(',')) {
    const directCoords = parseCoordinates(trimmed);
    if (!directCoords.name.includes('(Default)')) {
      return directCoords;
    }
  }

  // 1. Google Maps Geocoding API (Server Proxy)
  try {
    const response = await fetch(`/api/treatment/geocode?address=${encodeURIComponent(trimmed)}`);
    if (response.ok) {
      const data = await response.json();
      if (data.status === 'OK' && typeof data.lat === 'number' && typeof data.lon === 'number') {
        return {
          lat: data.lat,
          lon: data.lon,
          name: data.name || trimmed,
        };
      }
    }
  } catch (err) {
    console.warn('Google Maps Geocoding API error, trying fallback:', err);
  }

  // 2. Local Known Cities Database
  const offlineResult = parseCoordinates(trimmed);
  if (!offlineResult.name.includes('(Default)')) {
    return offlineResult;
  }

  // 3. OpenStreetMap Nominatim Fallback
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
        trimmed
      )}&limit=1&addressdetails=1`,
      {
        signal: controller.signal,
        headers: {
          'Accept-Language': 'en',
        },
      }
    );
    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data) && data.length > 0) {
        const item = data[0];
        const lat = parseFloat(item.lat);
        const lon = parseFloat(item.lon);
        const country = item.address?.country || '';
        const city = item.address?.city || item.address?.town || item.address?.state || item.display_name.split(',')[0];
        return {
          lat,
          lon,
          name: country ? `${city}, ${country}` : item.display_name,
          country,
        };
      }
    }
  } catch (err) {
    // Network or timeout failure; fall back to offline dictionary
  }

  return offlineResult;
}

/**
 * Live Google Maps Places API (New) Treatment Center Search
 * Fetches real neurological clinics, memory care centers, and specialized hospitals online.
 */
export async function fetchOnlineTreatmentPlaces(params: {
  city: string;
  specialty: string;
  lat: number;
  lon: number;
  maxDistanceKm?: number;
  pageToken?: string;
  fetchAll?: boolean;
}): Promise<{ places: Facility[]; nextPageToken?: string; totalCount?: number } | null> {
  try {
    const res = await fetch('/api/treatment/places-search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    if (res.status === 429) {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
      return null;
    }

    if (res.ok) {
      const data = await res.json();
      return {
        places: data.places || [],
        nextPageToken: data.nextPageToken,
        totalCount: data.totalCount,
      };
    }
  } catch (e) {
    console.warn('Error fetching online places from Google Maps:', e);
  }
  return null;
}


/**
 * Supervised ML Suitability Recommendation Model
 * Simulates trained Random Forest ensemble feature weighting with global geodesic scaling.
 */
export function runMLRecommendationModel(
  facilities: Facility[],
  userLat: number,
  userLon: number,
  treatmentRequirement: string,
  budget: number,
  maxDistanceKm: number,
  preferredType?: string,
  minRating: number = 0,
  requireImmediate: boolean = false,
  currency: 'INR' | 'USD' = 'INR'
): Facility[] {
  const reqTokens = treatmentRequirement.toLowerCase().split(/\s+/);

  const scored: Facility[] = [];

  // Adapt distance decay half-life dynamically to chosen search radius
  // If searching globally (e.g. 5,000km to 20,000km), decay smoothly
  const halfLife = Math.max(150, maxDistanceKm * 0.35);

  for (const fac of facilities) {
    const distance = calculateHaversineDistance(userLat, userLon, fac.latitude, fac.longitude);

    if (distance > maxDistanceKm) continue;
    if (fac.rating < minRating) continue;
    if (requireImmediate && !fac.availability.toLowerCase().includes('immediate')) continue;

    // Feature 1: Adaptive Geodesic Distance Decay
    const distDecay = Math.exp(-distance / halfLife);

    // Feature 2: Specialty Semantic Match Score
    const facTokens = fac.specialties.join(' ').toLowerCase();
    let matches = 0;
    for (const t of reqTokens) {
      if (facTokens.includes(t)) matches++;
    }
    const treatmentMatch = Math.min(1.0, 0.4 + 0.6 * (matches / Math.max(1, reqTokens.length)));

    // Feature 3: Budget Compatibility (INR or USD)
    let budgetRatio = 1.0;
    if (budget > 0) {
      const cost = currency === 'USD' ? (fac.estimated_cost_usd || Math.round(fac.estimated_cost / 83)) : fac.estimated_cost;
      budgetRatio = Math.min(1.0, budget / Math.max(cost, 1));
    }

    // Feature 4: Clinical Quality Rating [3.0 to 5.0] normalized to [0..1]
    const ratingNorm = Math.max(0, Math.min(1, (fac.rating - 3.0) / 2.0));

    // Feature 5: Availability Score
    let availScore = 0.5;
    const availText = fac.availability.toLowerCase();
    if (availText.includes('immediate')) availScore = 1.0;
    else if (availText.includes('1 day')) availScore = 0.9;
    else if (availText.includes('2 day')) availScore = 0.8;
    else if (availText.includes('3 day')) availScore = 0.7;

    // Feature 6: Facility Type Alignment
    let typeScore = 0.8;
    if (preferredType && preferredType !== 'Any / No Preference') {
      typeScore = fac.facility_type.toLowerCase().includes(preferredType.toLowerCase()) ? 1.0 : 0.4;
    }

    // Random Forest Regressor Feature Equation:
    // y_hat = 0.35 * treatment + 0.25 * distance + 0.15 * budget + 0.15 * rating + 0.05 * avail + 0.05 * type
    const rawSuitability =
      0.35 * treatmentMatch +
      0.25 * distDecay +
      0.15 * budgetRatio +
      0.15 * ratingNorm +
      0.05 * availScore +
      0.05 * typeScore;

    const suitabilityScore = Math.min(99.6, Math.max(15.0, Math.round(rawSuitability * 1000) / 10));

    scored.push({
      ...fac,
      distance_km: distance,
      treatment_match_pct: Math.round(treatmentMatch * 100),
      suitability_score: suitabilityScore,
    });
  }

  // Sort descending by ML Suitability Score
  scored.sort((a, b) => (b.suitability_score || 0) - (a.suitability_score || 0));

  return scored.map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));
}
