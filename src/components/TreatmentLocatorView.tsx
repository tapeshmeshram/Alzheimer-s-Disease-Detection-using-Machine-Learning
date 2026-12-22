// Source: Google Maps Platform Code Assist
import React, { useState, useEffect, useRef } from 'react';
import {
  APIProvider,
  Map,
  AdvancedMarker,
  Pin,
  InfoWindow,
} from '@vis.gl/react-google-maps';
import {
  Compass,
  MapPin,
  Search,
  Star,
  Phone,
  DollarSign,
  Calendar,
  SlidersHorizontal,
  Info,
  ShieldAlert,
  Sparkles,
  Navigation,
  Globe2,
  Crosshair,
  ExternalLink,
  Layers,
  CheckCircle2,
  ChevronDown,
  RefreshCw,
  PlusCircle,
} from 'lucide-react';
import { Facility, UserProfile } from '../types';
import { HEALTHCARE_FACILITIES } from '../data/facilities';
import {
  parseCoordinates,
  geocodeWorldwide,
  fetchOnlineTreatmentPlaces,
  runMLRecommendationModel,
  calculateHaversineDistance,
  KNOWN_CITIES,
} from '../utils/haversine';
import { saveUserTreatmentSearch } from '../utils/auth';

const GOOGLE_MAPS_API_KEY = (import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY || '';

interface TreatmentLocatorViewProps {
  initialSpecialty?: string;
  currentUser: UserProfile | null;
  onRequireAuth: () => void;
}

const SPECIALTIES_LIST = [
  'Neurology',
  'Memory clinic',
  'Geriatric care',
  'Psychiatric care',
  'Diagnostic imaging',
  'General hospital',
];

const FACILITY_TYPES = [
  'Any / No Preference',
  'Specialized Center',
  'Tertiary Care',
  'Teaching Hospital',
  'General Hospital',
];

// Global Hub Presets for rapid testing across continents
const GLOBAL_HUBS = [
  { name: 'Nashik (HQ Hub)', query: 'Nashik', region: 'India', flag: '🇮🇳' },
  { name: 'Mumbai', query: 'Mumbai', region: 'India', flag: '🇮🇳' },
  { name: 'Bengaluru', query: 'Bengaluru', region: 'India', flag: '🇮🇳' },
  { name: 'New Delhi', query: 'New Delhi', region: 'India', flag: '🇮🇳' },
  { name: 'New York', query: 'New York', region: 'North America', flag: '🇺🇸' },
  { name: 'San Francisco', query: 'San Francisco', region: 'North America', flag: '🇺🇸' },
  { name: 'Boston', query: 'Boston', region: 'North America', flag: '🇺🇸' },
  { name: 'Toronto', query: 'Toronto', region: 'North America', flag: '🇨🇦' },
  { name: 'London', query: 'London', region: 'Europe', flag: '🇬🇧' },
  { name: 'Berlin', query: 'Berlin', region: 'Europe', flag: '🇩🇪' },
  { name: 'Paris', query: 'Paris', region: 'Europe', flag: '🇫🇷' },
  { name: 'Zurich', query: 'Zurich', region: 'Europe', flag: '🇨🇭' },
  { name: 'Tokyo', query: 'Tokyo', region: 'Asia-Pacific', flag: '🇯🇵' },
  { name: 'Seoul', query: 'Seoul', region: 'Asia-Pacific', flag: '🇰🇷' },
  { name: 'Singapore', query: 'Singapore', region: 'Asia-Pacific', flag: '🇸🇬' },
  { name: 'Sydney', query: 'Sydney', region: 'Oceania', flag: '🇦🇺' },
  { name: 'Abu Dhabi', query: 'Abu Dhabi', region: 'Middle East', flag: '🇦🇪' },
  { name: 'São Paulo', query: 'São Paulo', region: 'Latin America', flag: '🇧🇷' },
  { name: 'Cape Town', query: 'Cape Town', region: 'Africa', flag: '🇿🇦' },
];

const RADIUS_PRESETS = [
  { label: '50 km (City)', value: 50 },
  { label: '250 km (Regional)', value: 250 },
  { label: '1,000 km (National)', value: 1000 },
  { label: '5,000 km (Continental)', value: 5000 },
  { label: '🌐 Anywhere in the World (20,000 km)', value: 20000 },
];

export const TreatmentLocatorView: React.FC<TreatmentLocatorViewProps> = ({
  initialSpecialty,
  currentUser,
  onRequireAuth,
}) => {
  // Query Constraints State
  const [cityInput, setCityInput] = useState('Nashik');
  const [specialty, setSpecialty] = useState(initialSpecialty || 'Neurology');
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [budget, setBudget] = useState<number>(60000);
  const [maxDistance, setMaxDistance] = useState<number>(20000); // Default to Anywhere in the World
  const [preferredType, setPreferredType] = useState('Any / No Preference');
  const [minRating, setMinRating] = useState<number>(4.0);
  const [immediateOnly, setImmediateOnly] = useState<boolean>(false);

  // Results State
  const [rankedResults, setRankedResults] = useState<Facility[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [isLocatingGps, setIsLocatingGps] = useState(false);
  const [locationStatus, setLocationStatus] = useState<string | null>(null);

  const [userCoords, setUserCoords] = useState<{ lat: number; lon: number; name: string }>({
    lat: 19.9975,
    lon: 73.7898,
    name: 'Nashik, Maharashtra, India',
  });

  // Map view toggle: 'google' for interactive Google Maps, 'world' for global projection, 'local' for focused delta
  const [mapMode, setMapMode] = useState<'google' | 'world' | 'local'>('google');

  // Selected facility for map focus & telemetry
  const [selectedFacility, setSelectedFacility] = useState<Facility | null>(null);

  // Suggestions dropdown state
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Google Maps Online places state
  const [rawFacilities, setRawFacilities] = useState<Facility[]>([]);
  const [nextPageToken, setNextPageToken] = useState<string | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [onlinePlacesCount, setOnlinePlacesCount] = useState<number>(0);

  // Sync specialty prop
  useEffect(() => {
    if (initialSpecialty) {
      setSpecialty(initialSpecialty);
    }
  }, [initialSpecialty]);

  // Adjust budget defaults on currency toggle
  const handleCurrencyChange = (newCurr: 'INR' | 'USD') => {
    if (newCurr === currency) return;
    setCurrency(newCurr);
    if (newCurr === 'USD') {
      setBudget(Math.round(budget / 83) || 1200);
    } else {
      setBudget(Math.round(budget * 83) || 60000);
    }
  };

  // Autocomplete typing filter from worldwide database
  const handleInputChange = (val: string) => {
    setCityInput(val);
    const clean = val.trim().toLowerCase();
    if (clean.length >= 2) {
      const matches = Object.keys(KNOWN_CITIES)
        .filter((c) => c.includes(clean))
        .slice(0, 6)
        .map((c) => c.toUpperCase());
      setSuggestions(matches);
      setShowSuggestions(matches.length > 0);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  // Close suggestions on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Initial execution on mount
  useEffect(() => {
    executeSearch();
  }, [currency]);

  // GPS Device Location Finder
  const handleUseCurrentGPS = () => {
    if (!navigator.geolocation) {
      setLocationStatus('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocatingGps(true);
    setLocationStatus('Acquiring precise satellite GPS coordinates...');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        const gpsName = `GPS Location (${lat.toFixed(3)}°, ${lon.toFixed(3)}°)`;

        setUserCoords({ lat, lon, name: gpsName });
        setCityInput(`${lat.toFixed(4)}, ${lon.toFixed(4)}`);
        setIsLocatingGps(false);
        setLocationStatus(`Locked GPS: ${lat.toFixed(4)}°N, ${lon.toFixed(4)}°E. Searching Google Maps...`);

        // Fetch live places around GPS
        const onlineResult = await fetchOnlineTreatmentPlaces({
          city: gpsName,
          specialty,
          lat,
          lon,
          maxDistanceKm: maxDistance,
          fetchAll: true,
        });

        const combined = onlineResult && onlineResult.places.length > 0 ? onlineResult.places : HEALTHCARE_FACILITIES;
        setRawFacilities(combined);
        setOnlinePlacesCount(onlineResult?.places.length || 0);
        setNextPageToken(onlineResult?.nextPageToken || null);
        computeAndRank(lat, lon, gpsName, combined);
      },
      (error) => {
        setIsLocatingGps(false);
        setLocationStatus(`GPS unavailable (${error.message}). You can type any city worldwide above.`);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  // Core execution handler with Worldwide Geocoding & Google Maps Places API (New)
  const executeSearch = async (overrideCity?: string) => {
    const targetQuery = overrideCity || cityInput;
    setIsGeocoding(true);
    setShowSuggestions(false);
    setLocationStatus('Locating coordinates via Google Maps Platform...');
    setNextPageToken(null);

    try {
      const resolved = await geocodeWorldwide(targetQuery);
      const coords = resolved || parseCoordinates(targetQuery);
      setUserCoords(coords);
      setLocationStatus(`Searching live Google Maps places for ${specialty} near ${coords.name}...`);

      // Query Google Maps Places API (New) online
      const onlineResult = await fetchOnlineTreatmentPlaces({
        city: coords.name,
        specialty,
        lat: coords.lat,
        lon: coords.lon,
        maxDistanceKm: maxDistance,
        fetchAll: true,
      });

      setIsGeocoding(false);

      let combined: Facility[] = [];
      if (onlineResult && onlineResult.places && onlineResult.places.length > 0) {
        setOnlinePlacesCount(onlineResult.places.length);
        setNextPageToken(onlineResult.nextPageToken || null);
        combined = [...onlineResult.places];
        // Merge with curated facilities if not duplicate
        const curated = HEALTHCARE_FACILITIES.filter(
          (cf) => !combined.some((op) => op.facility_name.toLowerCase() === cf.facility_name.toLowerCase())
        );
        combined.push(...curated);
        setLocationStatus(`Found ${onlineResult.places.length} real locations online via Google Maps Platform`);
      } else {
        setOnlinePlacesCount(0);
        combined = [...HEALTHCARE_FACILITIES];
        setLocationStatus(`Loaded ${combined.length} reference facilities for ${coords.name}`);
      }

      setRawFacilities(combined);
      computeAndRank(coords.lat, coords.lon, coords.name, combined);
    } catch (e) {
      setIsGeocoding(false);
      const coords = parseCoordinates(targetQuery);
      setUserCoords(coords);
      setRawFacilities(HEALTHCARE_FACILITIES);
      computeAndRank(coords.lat, coords.lon, coords.name, HEALTHCARE_FACILITIES);
    }
  };

  const handleLoadMorePlaces = async () => {
    if (!nextPageToken || isLoadingMore) return;
    setIsLoadingMore(true);

    try {
      const moreResult = await fetchOnlineTreatmentPlaces({
        city: userCoords.name,
        specialty,
        lat: userCoords.lat,
        lon: userCoords.lon,
        maxDistanceKm: maxDistance,
        pageToken: nextPageToken,
      });

      setIsLoadingMore(false);
      if (moreResult && moreResult.places && moreResult.places.length > 0) {
        setNextPageToken(moreResult.nextPageToken || null);
        const existingIds = new Set(rawFacilities.map((f) => f.facility_id));
        const newPlaces = moreResult.places.filter((p) => !existingIds.has(p.facility_id));
        const updated = [...rawFacilities, ...newPlaces];
        setRawFacilities(updated);
        setOnlinePlacesCount((prev) => prev + newPlaces.length);
        computeAndRank(userCoords.lat, userCoords.lon, userCoords.name, updated);
      } else {
        setNextPageToken(null);
      }
    } catch (e) {
      setIsLoadingMore(false);
    }
  };

  const computeAndRank = (
    lat: number,
    lon: number,
    locationName: string,
    facilitiesToRank: Facility[] = rawFacilities.length > 0 ? rawFacilities : HEALTHCARE_FACILITIES
  ) => {
    const scored = runMLRecommendationModel(
      facilitiesToRank,
      lat,
      lon,
      specialty,
      budget,
      maxDistance,
      preferredType,
      minRating,
      immediateOnly,
      currency
    );

    setRankedResults(scored);
    setHasSearched(true);
    if (scored.length > 0) {
      setSelectedFacility(scored[0]);
    } else {
      setSelectedFacility(null);
    }

    // Save search into authenticated user's history if logged in
    if (currentUser && scored.length > 0) {
      saveUserTreatmentSearch({
        userId: currentUser.id,
        location: locationName,
        treatmentRequirement: specialty,
        budget: budget,
        maxDistance: maxDistance,
        topFacility: scored[0].facility_name,
        suitabilityScore: scored[0].suitability_score || 0,
      });
    }
  };

  const handleSelectPresetHub = (hub: (typeof GLOBAL_HUBS)[0]) => {
    setCityInput(hub.query);
    executeSearch(hub.query);
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* Title Header */}
      <div className="border-b border-slate-800 pb-5">
        <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider font-mono">
          <Globe2 className="w-4 h-4" /> Module 2: Global Health Informatics &amp; Machine Learning
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1">
          Worldwide Treatment Facility Recommendation Locator
        </h1>
        <p className="text-sm text-slate-400 mt-1 max-w-3xl">
          Search anywhere in the world. Ranks premier global memory clinics, research hospitals, and regional neurology centers using a multi-criteria Random Forest model incorporating spherical Haversine geodesic metrics, specialty alignment, clinical quality, and budget compatibility.
        </p>
      </div>

      {/* Global Query Filter Parameters */}
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-emerald-400" />
            Patient Origin &amp; Care Search Parameters
          </h3>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Currency:</span>
            <div className="inline-flex rounded-lg border border-slate-700 bg-slate-800 p-0.5 font-mono text-xs">
              <button
                type="button"
                onClick={() => handleCurrencyChange('INR')}
                className={`px-2.5 py-0.5 rounded-md transition ${
                  currency === 'INR' ? 'bg-emerald-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                ₹ INR
              </button>
              <button
                type="button"
                onClick={() => handleCurrencyChange('USD')}
                className={`px-2.5 py-0.5 rounded-md transition ${
                  currency === 'USD' ? 'bg-emerald-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                $ USD
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* User Worldwide Location Input */}
          <div className="relative" ref={searchContainerRef}>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                Search Origin Anywhere in the World
              </label>
              <button
                type="button"
                onClick={handleUseCurrentGPS}
                disabled={isLocatingGps}
                className="text-[11px] text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-mono transition"
                title="Detect device GPS location"
              >
                <Crosshair className={`w-3 h-3 ${isLocatingGps ? 'animate-spin' : ''}`} />
                <span>{isLocatingGps ? 'Acquiring GPS...' : 'Use My GPS'}</span>
              </button>
            </div>

            <div className="relative">
              <MapPin className="w-4 h-4 text-emerald-400 absolute left-3 top-3" />
              <input
                type="text"
                value={cityInput}
                onChange={(e) => handleInputChange(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && executeSearch()}
                placeholder="City, country, or lat/lon (e.g. London, New York, Tokyo, 40.71,-74.00)..."
                className="w-full pl-9 pr-10 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              />
              <button
                type="button"
                onClick={() => executeSearch()}
                className="absolute right-2 top-2 p-1 text-slate-400 hover:text-emerald-400 transition"
                title="Search"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>

            {/* Suggestions dropdown */}
            {showSuggestions && (
              <div className="absolute z-30 left-0 right-0 mt-1 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden text-xs">
                {suggestions.map((sug) => (
                  <button
                    key={sug}
                    type="button"
                    onClick={() => {
                      setCityInput(sug);
                      executeSearch(sug);
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-emerald-600/20 hover:text-emerald-300 text-slate-200 border-b border-slate-800/60 last:border-0 transition"
                  >
                    📍 {sug}
                  </button>
                ))}
              </div>
            )}

            {/* Feedback status */}
            {locationStatus && (
              <span className="text-[10px] text-emerald-400 font-mono block mt-1 truncate">
                {locationStatus}
              </span>
            )}
          </div>

          {/* Target Care Specialty */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Target Care Specialty
            </label>
            <select
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
            >
              {SPECIALTIES_LIST.map((spec) => (
                <option key={spec} value={spec}>
                  {spec}
                </option>
              ))}
            </select>
            <span className="text-[10px] text-slate-500 block mt-1">
              Derived from diagnostic MRI classification or tailored by clinician
            </span>
          </div>

          {/* Facility Type Filter */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Facility Institutional Type
            </label>
            <select
              value={preferredType}
              onChange={(e) => setPreferredType(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
            >
              {FACILITY_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            <span className="text-[10px] text-slate-500 block mt-1">
              Specialized Memory Clinic, Tertiary Care Hospital, or Teaching Center
            </span>
          </div>
        </div>

        {/* Global Cities Quick Select Pills */}
        <div className="space-y-1.5 pt-1">
          <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
            <Globe2 className="w-3 h-3 text-emerald-400" />
            Quick Global Hubs &amp; Major Cities:
          </span>
          <div className="flex flex-wrap gap-1.5 overflow-x-auto text-[11px] max-h-16 scrollbar-thin">
            {GLOBAL_HUBS.map((hub) => (
              <button
                key={hub.name}
                type="button"
                onClick={() => handleSelectPresetHub(hub)}
                className={`px-2.5 py-1 rounded-lg border transition flex items-center gap-1 font-mono ${
                  cityInput.toLowerCase().includes(hub.query.toLowerCase())
                    ? 'bg-emerald-600/30 border-emerald-500 text-emerald-200 shadow-sm shadow-emerald-500/20'
                    : 'bg-slate-800/80 border-slate-700/80 text-slate-400 hover:text-white hover:border-slate-600'
                }`}
              >
                <span>{hub.flag}</span>
                <span>{hub.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Sliders Grid: Radius (Anywhere in the World), Budget, Rating */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-3 border-t border-slate-800/60">
          {/* Radius with Anywhere in the World */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-300 font-medium">Search Radius (Haversine):</span>
              <span className="text-emerald-400 font-mono font-bold">
                {maxDistance >= 20000 ? '🌐 Anywhere in World' : `${maxDistance.toLocaleString()} km`}
              </span>
            </div>
            <input
              type="range"
              min="50"
              max="20000"
              step="50"
              value={maxDistance}
              onChange={(e) => setMaxDistance(parseInt(e.target.value))}
              className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
            {/* Quick Radius Preset buttons */}
            <div className="flex flex-wrap gap-1 text-[10px] font-mono">
              {RADIUS_PRESETS.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setMaxDistance(p.value)}
                  className={`px-1.5 py-0.5 rounded border transition ${
                    maxDistance === p.value
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Budget Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-300 font-medium">Max Financial Budget:</span>
              <span className="text-emerald-400 font-mono font-bold">
                {currency === 'INR' ? `₹${budget.toLocaleString('en-IN')}` : `$${budget.toLocaleString('en-US')}`}
              </span>
            </div>
            <input
              type="range"
              min={currency === 'INR' ? 10000 : 200}
              max={currency === 'INR' ? 250000 : 3500}
              step={currency === 'INR' ? 5000 : 50}
              value={budget}
              onChange={(e) => setBudget(parseInt(e.target.value))}
              className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
            <span className="text-[10px] text-slate-500 block">
              {currency === 'INR'
                ? 'Adjustable from ₹10,000 to ₹250,000'
                : 'Adjustable from $200 to $3,500 USD'}
            </span>
          </div>

          {/* Minimum Rating */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-300 font-medium">Minimum Clinical Rating:</span>
              <span className="text-emerald-400 font-mono font-bold">{minRating.toFixed(1)} ★</span>
            </div>
            <input
              type="range"
              min="3.5"
              max="5.0"
              step="0.1"
              value={minRating}
              onChange={(e) => setMinRating(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
            <span className="text-[10px] text-slate-500 block">
              Filter out facilities below threshold
            </span>
          </div>
        </div>

        {/* Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-800/60">
          <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
            <input
              type="checkbox"
              checked={immediateOnly}
              onChange={(e) => setImmediateOnly(e.target.checked)}
              className="rounded bg-slate-800 border-slate-700 text-emerald-500 focus:ring-0 w-4 h-4"
            />
            <span>Filter Immediate Appointment Availability Only</span>
          </label>

          <button
            id="run-treatment-search-btn"
            onClick={() => executeSearch()}
            disabled={isGeocoding}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm shadow-lg shadow-emerald-600/30 transition flex items-center gap-2"
          >
            {isGeocoding ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Locating Globally...</span>
              </>
            ) : (
              <>
                <Search className="w-4 h-4" />
                <span>Compute Worldwide ML Rankings</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Results Grid: Ranked Facility Cards & Spatial Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Ranked Facilities List (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                Ranked Healthcare Facilities ({rankedResults.length} Available)
              </h3>
              {onlinePlacesCount > 0 && (
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-blue-500/15 text-blue-300 border border-blue-500/30 flex items-center gap-1">
                  📍 {onlinePlacesCount} Live Google Maps
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
              <span>Origin:</span>
              <span className="text-emerald-400 font-bold truncate max-w-xs">{userCoords.name}</span>
            </div>
          </div>

          {rankedResults.length === 0 ? (
            <div className="p-8 rounded-2xl bg-slate-900/60 border border-slate-800 text-center text-slate-400 text-sm space-y-3">
              <p>
                No healthcare centers matched your strict constraints (radius {maxDistance >= 20000 ? 'Worldwide' : `${maxDistance} km`}, rating ≥ {minRating.toFixed(1)}★).
              </p>
              <button
                type="button"
                onClick={() => {
                  setMaxDistance(20000);
                  setMinRating(3.5);
                  executeSearch();
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold hover:bg-emerald-600/30 transition"
              >
                Expand Search to Anywhere in the World (20,000 km)
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {rankedResults.map((fac) => {
                const isSelected = selectedFacility?.facility_id === fac.facility_id;
                const distanceMiles = Math.round((fac.distance_km || 0) * 0.621371);
                const isGooglePlace = fac.source === 'google_maps_places';

                return (
                  <div
                    key={fac.facility_id}
                    onClick={() => setSelectedFacility(fac)}
                    className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-slate-900 border-emerald-500/80 shadow-xl shadow-emerald-500/10'
                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/80'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs font-mono shrink-0 ${
                            fac.rank === 1
                              ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/30'
                              : fac.rank === 2
                              ? 'bg-blue-500 text-white'
                              : fac.rank === 3
                              ? 'bg-indigo-500 text-white'
                              : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          #{fac.rank}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h4 className="font-bold text-base text-white leading-tight">
                              {fac.facility_name}
                            </h4>
                            {isGooglePlace && (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-blue-500/20 text-blue-300 border border-blue-500/40 flex items-center gap-0.5">
                                📍 Google Maps Verified
                              </span>
                            )}
                            {fac.country && (
                              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800 text-slate-300 border border-slate-700">
                                {fac.country}
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-slate-400 block mt-0.5">
                            {fac.city} {fac.region ? `(${fac.region})` : ''} •{' '}
                            <span className="text-slate-300 font-medium">{fac.facility_type}</span>
                          </span>
                        </div>
                      </div>

                      {/* ML Suitability Score Badge */}
                      <div className="text-right shrink-0">
                        <div className="px-2.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 font-mono font-bold text-xs">
                          {fac.suitability_score}% ML Fit
                        </div>
                        <span className="text-[10px] text-slate-400 block mt-1">
                          Random Forest Fit
                        </span>
                      </div>
                    </div>

                    {/* Metadata Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4 pt-3 border-t border-slate-800/80 text-xs text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <Navigation className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                        <span>
                          <strong>{fac.distance_km?.toLocaleString()} km</strong>{' '}
                          <span className="text-slate-500 text-[10px]">({distanceMiles} mi)</span>
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <DollarSign className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>
                          {currency === 'INR' ? (
                            <>Est: <strong>₹{fac.estimated_cost.toLocaleString('en-IN')}</strong></>
                          ) : (
                            <>Est: <strong>${(fac.estimated_cost_usd || Math.round(fac.estimated_cost / 83)).toLocaleString()}</strong></>
                          )}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Star className="w-3.5 h-3.5 text-amber-400 shrink-0 fill-amber-400" />
                        <span>
                          <strong>{fac.rating.toFixed(1)}</strong>
                          {fac.user_ratings_total ? (
                            <span className="text-[10px] text-slate-400 font-mono ml-1">
                              ({fac.user_ratings_total})
                            </span>
                          ) : (
                            ' / 5.0'
                          )}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        <span className="truncate">{fac.availability}</span>
                      </div>
                    </div>

                    {/* Specialties Tags */}
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {fac.specialties.map((s) => (
                        <span
                          key={s}
                          className="px-2 py-0.5 rounded-md bg-slate-800/90 text-slate-300 text-[10px] font-mono border border-slate-700/60"
                        >
                          {s}
                        </span>
                      ))}
                    </div>

                    {/* Contact, Address & Directions bar */}
                    <div className="mt-3 pt-2 text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/40">
                      <span className="truncate max-w-sm">{fac.address}</span>
                      <div className="flex items-center gap-3 font-mono font-medium">
                        <a
                          href={
                            fac.google_maps_uri ||
                            `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                              fac.facility_name + ' ' + fac.address
                            )}`
                          }
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-400 hover:text-blue-300 flex items-center gap-1"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>View on Google Maps</span>
                        </a>
                        <a
                          href={`tel:${fac.contact}`}
                          className="text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                        >
                          <Phone className="w-3 h-3" />
                          <span>{fac.contact}</span>
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Load More Places from Google Maps Button */}
              {nextPageToken && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleLoadMorePlaces}
                    disabled={isLoadingMore}
                    className="w-full py-3 rounded-xl bg-slate-800/90 hover:bg-slate-800 text-emerald-400 font-semibold text-xs border border-emerald-500/30 transition flex items-center justify-center gap-2 shadow-lg"
                  >
                    {isLoadingMore ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
                        <span>Querying Google Maps Places API (New)...</span>
                      </>
                    ) : (
                      <>
                        <PlusCircle className="w-4 h-4 text-emerald-400" />
                        <span>Load More Online Locations from Google Maps (+20 Centers)</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Mandatory Google Maps Attribution */}
              <div className="text-[10px] text-slate-500 font-mono text-center pt-2">
                Google Maps
              </div>
            </div>
          )}
        </div>

        {/* Right: Spatial Map & Facility Detail Card (5 cols) */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-20">
          {/* Visual Coordinate Map */}
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-300">
              <span className="flex items-center gap-1.5 font-mono">
                <Globe2 className="w-4 h-4 text-emerald-400" />
                {mapMode === 'google'
                  ? 'Interactive Google Map (Satellite / Vector)'
                  : mapMode === 'world'
                  ? 'Global Equirectangular Projection'
                  : 'Regional Local Delta Map'}
              </span>
              <div className="inline-flex rounded-md border border-slate-700 bg-slate-800 p-0.5 text-[10px] font-mono">
                <button
                  type="button"
                  onClick={() => setMapMode('google')}
                  className={`px-2 py-0.5 rounded transition ${
                    mapMode === 'google' ? 'bg-emerald-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Google Maps
                </button>
                <button
                  type="button"
                  onClick={() => setMapMode('world')}
                  className={`px-2 py-0.5 rounded transition ${
                    mapMode === 'world' ? 'bg-emerald-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  World
                </button>
                <button
                  type="button"
                  onClick={() => setMapMode('local')}
                  className={`px-2 py-0.5 rounded transition ${
                    mapMode === 'local' ? 'bg-emerald-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Local
                </button>
              </div>
            </div>

            {/* Custom SVG World Coordinate Map */}
            <div className="relative w-full h-80 rounded-xl bg-slate-950 border border-slate-800 overflow-hidden flex items-center justify-center">
              {mapMode === 'google' ? (
                /* Official Interactive Google Maps Platform Component */
                GOOGLE_MAPS_API_KEY ? (
                  <APIProvider apiKey={GOOGLE_MAPS_API_KEY} solutionChannel="gmp_mcp_codeassist_v1_aistudio">
                    <Map
                      mapId="DEMO_MAP_ID"
                      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                      style={{ width: '100%', height: '100%' }}
                      defaultCenter={{ lat: userCoords.lat, lng: userCoords.lon }}
                      center={{
                        lat: selectedFacility?.latitude || userCoords.lat,
                        lng: selectedFacility?.longitude || userCoords.lon,
                      }}
                      zoom={selectedFacility ? 13 : 10}
                      gestureHandling="greedy"
                      disableDefaultUI={false}
                    >
                      {/* User Origin Pin */}
                      <AdvancedMarker
                        position={{ lat: userCoords.lat, lng: userCoords.lon }}
                        title={`Your Search Origin: ${userCoords.name}`}
                      >
                        <Pin background="#2563eb" glyphColor="#ffffff" borderColor="#1d4ed8" scale={1.15} />
                      </AdvancedMarker>

                      {/* Healthcare Facilities Pins */}
                      {rankedResults.slice(0, 35).map((fac) => {
                        const isFocused = selectedFacility?.facility_id === fac.facility_id;
                        return (
                          <AdvancedMarker
                            key={fac.facility_id}
                            position={{ lat: fac.latitude, lng: fac.longitude }}
                            onClick={() => setSelectedFacility(fac)}
                            title={`${fac.facility_name} (#${fac.rank})`}
                          >
                            <Pin
                              background={isFocused ? '#10b981' : fac.rank <= 3 ? '#3b82f6' : '#64748b'}
                              glyphColor="#ffffff"
                              borderColor="#0f172a"
                              scale={isFocused ? 1.25 : 0.9}
                            />
                          </AdvancedMarker>
                        );
                      })}

                      {selectedFacility && (
                        <InfoWindow
                          position={{ lat: selectedFacility.latitude, lng: selectedFacility.longitude }}
                          onCloseClick={() => {}}
                        >
                          <div className="p-1 text-slate-900 max-w-xs font-sans">
                            <div className="font-bold text-xs leading-tight">{selectedFacility.facility_name}</div>
                            <div className="text-[10px] text-slate-600 mt-0.5 line-clamp-2">{selectedFacility.address}</div>
                            <div className="flex items-center gap-2 mt-1.5 text-[10px] font-mono font-bold text-emerald-700">
                              <span>★ {selectedFacility.rating.toFixed(1)}</span>
                              <span>{selectedFacility.distance_km} km</span>
                              <span>{selectedFacility.suitability_score}% ML Fit</span>
                            </div>
                          </div>
                        </InfoWindow>
                      )}
                    </Map>
                  </APIProvider>
                ) : (
                  <div className="flex flex-col items-center justify-center p-4 text-center text-xs text-slate-400">
                    <MapPin className="w-6 h-6 text-slate-600 mb-2" />
                    <p>Google Maps Platform API Key loading...</p>
                  </div>
                )
              ) : mapMode === 'world' ? (
                /* Worldwide Equirectangular Map Projection */
                <svg className="w-full h-full" viewBox="0 0 360 180">
                  {/* Oceanic Grid lines */}
                  <rect x="0" y="0" width="360" height="180" fill="#030712" />
                  <line x1="0" y1="45" x2="360" y2="45" stroke="#1e293b" strokeWidth="0.5" strokeDasharray="2 2" />
                  <line x1="0" y1="90" x2="360" y2="90" stroke="#334155" strokeWidth="0.8" />
                  <line x1="0" y1="135" x2="360" y2="135" stroke="#1e293b" strokeWidth="0.5" strokeDasharray="2 2" />
                  <line x1="90" y1="0" x2="90" y2="180" stroke="#1e293b" strokeWidth="0.5" strokeDasharray="2 2" />
                  <line x1="180" y1="0" x2="180" y2="180" stroke="#334155" strokeWidth="0.8" />
                  <line x1="270" y1="0" x2="270" y2="180" stroke="#1e293b" strokeWidth="0.5" strokeDasharray="2 2" />

                  {/* Stylized Continental Outlines */}
                  {/* North America */}
                  <path
                    d="M 40 25 Q 75 20 100 35 Q 115 50 105 75 Q 90 85 80 80 Q 60 70 45 50 Z"
                    fill="#0f172a"
                    stroke="#1e293b"
                    strokeWidth="0.8"
                  />
                  {/* South America */}
                  <path
                    d="M 85 90 Q 110 100 105 130 Q 95 160 85 165 Q 75 140 80 110 Z"
                    fill="#0f172a"
                    stroke="#1e293b"
                    strokeWidth="0.8"
                  />
                  {/* Europe */}
                  <path
                    d="M 170 30 Q 200 25 210 45 Q 195 65 175 60 Q 165 45 170 30 Z"
                    fill="#0f172a"
                    stroke="#1e293b"
                    strokeWidth="0.8"
                  />
                  {/* Africa */}
                  <path
                    d="M 170 70 Q 210 70 215 105 Q 200 145 185 150 Q 165 125 165 95 Z"
                    fill="#0f172a"
                    stroke="#1e293b"
                    strokeWidth="0.8"
                  />
                  {/* Asia */}
                  <path
                    d="M 210 25 Q 290 20 310 50 Q 300 95 260 90 Q 240 75 220 55 Z"
                    fill="#0f172a"
                    stroke="#1e293b"
                    strokeWidth="0.8"
                  />
                  {/* India Subcontinent */}
                  <path
                    d="M 245 75 Q 260 75 258 95 Q 252 110 248 95 Z"
                    fill="#1e293b"
                    stroke="#334155"
                    strokeWidth="0.8"
                  />
                  {/* Australia */}
                  <path
                    d="M 295 120 Q 335 120 330 145 Q 305 155 295 140 Z"
                    fill="#0f172a"
                    stroke="#1e293b"
                    strokeWidth="0.8"
                  />

                  {/* Equator & Prime Meridian Text */}
                  <text x="182" y="12" fill="#475569" fontSize="6" fontFamily="monospace">0° Lat (Equator)</text>

                  {/* Great Circle Flight Path from User Origin to Selected Facility */}
                  {selectedFacility && (() => {
                    const uX = ((userCoords.lon + 180) / 360) * 360;
                    const uY = ((90 - userCoords.lat) / 180) * 180;
                    const fX = ((selectedFacility.longitude + 180) / 360) * 360;
                    const fY = ((90 - selectedFacility.latitude) / 180) * 180;
                    const midX = (uX + fX) / 2;
                    const midY = Math.min(uY, fY) - 18;

                    return (
                      <g>
                        <path
                          d={`M ${uX} ${uY} Q ${midX} ${midY} ${fX} ${fY}`}
                          fill="none"
                          stroke="#10b981"
                          strokeWidth="1.2"
                          strokeDasharray="3 2"
                        />
                      </g>
                    );
                  })()}

                  {/* Render All Matched Facilities on the Globe */}
                  {rankedResults.map((fac) => {
                    const x = ((fac.longitude + 180) / 360) * 360;
                    const y = ((90 - fac.latitude) / 180) * 180;
                    const isSelected = selectedFacility?.facility_id === fac.facility_id;

                    return (
                      <g
                        key={fac.facility_id}
                        className="cursor-pointer"
                        onClick={() => setSelectedFacility(fac)}
                      >
                        <circle
                          cx={x}
                          cy={y}
                          r={isSelected ? 4 : 2.5}
                          fill={isSelected ? '#10b981' : '#64748b'}
                          stroke="#ffffff"
                          strokeWidth={isSelected ? '0.8' : '0.4'}
                        />
                        {isSelected && (
                          <circle cx={x} cy={y} r="7" fill="#10b981" opacity="0.25" className="animate-ping" />
                        )}
                        <text
                          x={x}
                          y={y - 5}
                          fill={isSelected ? '#34d399' : '#94a3b8'}
                          fontSize="5.5"
                          textAnchor="middle"
                          fontFamily="monospace"
                          fontWeight={isSelected ? 'bold' : 'normal'}
                        >
                          #{fac.rank} {fac.city}
                        </text>
                      </g>
                    );
                  })}

                  {/* Patient Origin Pin on the Globe */}
                  {(() => {
                    const uX = ((userCoords.lon + 180) / 360) * 360;
                    const uY = ((90 - userCoords.lat) / 180) * 180;
                    return (
                      <g>
                        <circle cx={uX} cy={uY} r="7" fill="#3b82f6" opacity="0.3" className="animate-ping" />
                        <circle cx={uX} cy={uY} r="3.5" fill="#3b82f6" stroke="#ffffff" strokeWidth="0.8" />
                        <text
                          x={uX}
                          y={uY + 9}
                          fill="#93c5fd"
                          fontSize="6"
                          textAnchor="middle"
                          fontWeight="bold"
                          fontFamily="monospace"
                        >
                          YOU ({userCoords.name.split(',')[0]})
                        </text>
                      </g>
                    );
                  })()}
                </svg>
              ) : (
                /* Regional Local Delta Map */
                <svg className="w-full h-full" viewBox="0 0 400 300">
                  <line x1="0" y1="75" x2="400" y2="75" stroke="#1e293b" strokeDasharray="4 4" />
                  <line x1="0" y1="150" x2="400" y2="150" stroke="#1e293b" strokeDasharray="4 4" />
                  <line x1="0" y1="225" x2="400" y2="225" stroke="#1e293b" strokeDasharray="4 4" />
                  <line x1="100" y1="0" x2="100" y2="300" stroke="#1e293b" strokeDasharray="4 4" />
                  <line x1="200" y1="0" x2="200" y2="300" stroke="#1e293b" strokeDasharray="4 4" />
                  <line x1="300" y1="0" x2="300" y2="300" stroke="#1e293b" strokeDasharray="4 4" />

                  {/* User Origin Pin (Centered at 200, 150) */}
                  <circle cx="200" cy="150" r="8" fill="#3b82f6" opacity="0.8" />
                  <circle cx="200" cy="150" r="16" fill="#3b82f6" opacity="0.2" className="animate-ping" />
                  <text x="200" y="175" fill="#93c5fd" fontSize="10" textAnchor="middle" fontWeight="bold">
                    Origin ({userCoords.name.split(',')[0]})
                  </text>

                  {/* Regional pins */}
                  {rankedResults.slice(0, 10).map((fac) => {
                    const dx = (fac.longitude - userCoords.lon) * 12;
                    const dy = -(fac.latitude - userCoords.lat) * 12;
                    const pinX = Math.max(20, Math.min(380, 200 + dx));
                    const pinY = Math.max(20, Math.min(270, 150 + dy));
                    const isFocused = selectedFacility?.facility_id === fac.facility_id;

                    return (
                      <g
                        key={fac.facility_id}
                        className="cursor-pointer"
                        onClick={() => setSelectedFacility(fac)}
                      >
                        {isFocused && (
                          <line
                            x1="200"
                            y1="150"
                            x2={pinX}
                            y2={pinY}
                            stroke="#10b981"
                            strokeWidth="2"
                            strokeDasharray="3 3"
                          />
                        )}
                        <circle
                          cx={pinX}
                          cy={pinY}
                          r={isFocused ? 9 : 6}
                          fill={isFocused ? '#10b981' : '#64748b'}
                          stroke="#ffffff"
                          strokeWidth={isFocused ? '2' : '1'}
                        />
                        <text
                          x={pinX}
                          y={pinY - 10}
                          fill={isFocused ? '#34d399' : '#cbd5e1'}
                          fontSize="9"
                          textAnchor="middle"
                          fontWeight={isFocused ? 'bold' : 'normal'}
                        >
                          #{fac.rank} {fac.city}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              )}
            </div>
            <p className="text-[11px] text-slate-400 text-center">
              {mapMode === 'google'
                ? 'Interactive Google Maps with Advanced Markers. Click any pin to inspect facility details.'
                : mapMode === 'world'
                ? 'Equirectangular global coordinate projection. Click any pin to inspect flightpath & geodesic distance.'
                : 'Local geodesic delta scatter relative to your origin. Switch to "Google Maps" for satellite/vector view.'}
            </p>
          </div>

          {/* Selected Facility Focal Card */}
          {selectedFacility && (
            <div className="p-6 rounded-2xl bg-slate-900/90 border border-emerald-500/40 shadow-xl space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase">
                      Focused Clinical Institution
                    </span>
                    {selectedFacility.country && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-800 text-slate-300 border border-slate-700">
                        {selectedFacility.country}
                      </span>
                    )}
                  </div>
                  <h4 className="text-lg font-bold text-white mt-0.5">
                    {selectedFacility.facility_name}
                  </h4>
                  <span className="text-xs text-slate-300 block mt-0.5">
                    {selectedFacility.address}
                  </span>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xl font-bold font-mono text-emerald-400">
                    #{selectedFacility.rank}
                  </div>
                  <span className="text-[10px] text-slate-400">Top Rank</span>
                </div>
              </div>

              {/* Haversine Geodesic Math Box */}
              <div className="p-3.5 bg-slate-950/70 border border-slate-800 rounded-xl space-y-1.5 font-mono text-[11px]">
                <div className="text-slate-400 flex items-center justify-between">
                  <span>Great-Circle Geodesic Distance:</span>
                  <span className="text-emerald-400 font-bold text-xs">
                    {selectedFacility.distance_km?.toLocaleString()} km
                  </span>
                </div>
                <div className="text-slate-500 text-[10px] flex items-center justify-between">
                  <span>Equivalent Statute Distance:</span>
                  <span className="text-slate-300">
                    {Math.round((selectedFacility.distance_km || 0) * 0.621371).toLocaleString()} miles
                  </span>
                </div>
                <div className="text-slate-500 text-[10px]">
                  Coordinates: ({selectedFacility.latitude.toFixed(4)}°N, {selectedFacility.longitude.toFixed(4)}°E)
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-2">
                <a
                  href={`tel:${selectedFacility.contact}`}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition flex items-center justify-center gap-2 shadow-md shadow-emerald-600/30"
                >
                  <Phone className="w-3.5 h-3.5" /> Call Desk
                </a>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    selectedFacility.facility_name + ' ' + selectedFacility.address
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition flex items-center justify-center gap-1.5"
                >
                  <Navigation className="w-3.5 h-3.5 text-blue-400" /> Directions / Maps
                </a>
              </div>

              {/* Explicit Medical Distinction Notice */}
              <div className="p-3 rounded-lg bg-amber-950/30 border border-amber-800/40 text-[11px] text-amber-300/90 leading-normal">
                <strong>Academic Support Notice</strong>: The ML Suitability Score is a computed mathematical score reflecting multi-attribute constraint satisfaction across geodesic distance, budget, quality ratings, and clinical specialty alignment. It is <strong>NOT</strong> a clinical endorsement or guarantee of treatment outcome.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
