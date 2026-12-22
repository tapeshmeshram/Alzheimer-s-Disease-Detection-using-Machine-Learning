export type AlzheimerClass = 
  | 'Non_Demented'
  | 'Very_Mild_Demented'
  | 'Mild_Demented'
  | 'Moderate_Demented';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role?: string;
  createdAt: string;
}

export interface PredictionRecord {
  id: string;
  userId: string;
  mriName: string;
  predictedClass: AlzheimerClass;
  confidence: number;
  probabilities: Record<AlzheimerClass, number>;
  featureVectorSample: number[];
  date: string;
  modelVersion: string;
}

export interface Facility {
  facility_id: string;
  facility_name: string;
  latitude: number;
  longitude: number;
  city: string;
  country?: string;
  region?: string;
  specialties: string[];
  facility_type: string;
  estimated_cost: number;
  estimated_cost_usd?: number;
  rating: number;
  user_ratings_total?: number;
  availability: string;
  contact: string;
  address: string;
  google_maps_uri?: string;
  website_uri?: string;
  source?: 'google_maps_places' | 'curated_database';
  // Computed recommendation fields
  distance_km?: number;
  treatment_match_pct?: number;
  suitability_score?: number;
  rank?: number;
}

export interface TreatmentSearchRecord {
  id: string;
  userId: string;
  location: string;
  treatmentRequirement: string;
  budget: number;
  maxDistance: number;
  topFacility: string;
  suitabilityScore: number;
  searchDate: string;
}

export interface CareStageMapping {
  recommendedSpecialty: string;
  careLevel: string;
  description: string;
  urgency: string;
  defaultBudget: number;
}

export interface MriAnalysisResult {
  isBrainMri: boolean;
  detectedSubject?: string;
  rejectionReason?: string | null;
  scanDetails?: {
    plane: string;
    sequence: string;
  };
  predictedClass: AlzheimerClass | null;
  confidence: number;
  probabilities: Record<AlzheimerClass, number>;
  structuralObservations?: {
    ventricularExpansion?: string;
    hippocampalVolume?: string;
    corticalAtrophy?: string;
    medialTemporalLobe?: string;
  } | null;
  keyFindings?: string[];
  focalCoordinates?: {
    xRatio: number;
    yRatio: number;
    label: string;
    intensity: number;
  }[];
  source?: string;
}

export interface TherapistMessage {
  id: string;
  sender: 'therapist' | 'user';
  text: string;
  timestamp: string;
  stageContext?: AlzheimerClass;
  actionSuggestions?: string[];
  category?: 'emotional' | 'guidance' | 'caregiver' | 'exercise';
}

export interface TherapistSession {
  patientStage: AlzheimerClass;
  patientName?: string;
  notes?: string;
}

