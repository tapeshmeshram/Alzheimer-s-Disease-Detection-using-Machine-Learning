import { UserProfile, PredictionRecord, TreatmentSearchRecord } from '../types';

const STORAGE_USERS_KEY = 'alzheimer_ml_users';
const STORAGE_CURRENT_USER_KEY = 'alzheimer_ml_current_user';
const STORAGE_PREDICTIONS_KEY = 'alzheimer_ml_predictions';
const STORAGE_SEARCHES_KEY = 'alzheimer_ml_searches';

export function getStoredUsers(): UserProfile[] {
  try {
    const raw = localStorage.getItem(STORAGE_USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function getCurrentUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem(STORAGE_CURRENT_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function registerUser(name: string, email: string, phone?: string): { success: boolean; error?: string; user?: UserProfile } {
  const users = getStoredUsers();
  const cleanEmail = email.trim().toLowerCase();

  if (users.some((u) => u.email === cleanEmail)) {
    return { success: false, error: 'An account with this email address already exists.' };
  }

  const newUser: UserProfile = {
    id: 'USR-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
    name: name.trim(),
    email: cleanEmail,
    phone: phone?.trim(),
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
  localStorage.setItem(STORAGE_CURRENT_USER_KEY, JSON.stringify(newUser));

  return { success: true, user: newUser };
}

export function loginUser(email: string): { success: boolean; error?: string; user?: UserProfile } {
  const users = getStoredUsers();
  const cleanEmail = email.trim().toLowerCase();
  const found = users.find((u) => u.email === cleanEmail);

  if (!found) {
    // If first-time user login without explicit sign-up, create demo academic user
    const defaultUser: UserProfile = {
      id: 'USR-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
      name: email.split('@')[0].replace('.', ' ').toUpperCase(),
      email: cleanEmail,
      createdAt: new Date().toISOString(),
    };
    users.push(defaultUser);
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
    localStorage.setItem(STORAGE_CURRENT_USER_KEY, JSON.stringify(defaultUser));
    return { success: true, user: defaultUser };
  }

  localStorage.setItem(STORAGE_CURRENT_USER_KEY, JSON.stringify(found));
  return { success: true, user: found };
}

export function logoutUser(): void {
  localStorage.removeItem(STORAGE_CURRENT_USER_KEY);
}

// User-Isolated Prediction History
export function saveUserPrediction(record: Omit<PredictionRecord, 'id' | 'date'>): PredictionRecord {
  const fullRecord: PredictionRecord = {
    ...record,
    id: 'PRED-' + Date.now().toString(36).toUpperCase(),
    date: new Date().toLocaleString(),
  };

  try {
    const raw = localStorage.getItem(STORAGE_PREDICTIONS_KEY);
    const list: PredictionRecord[] = raw ? JSON.parse(raw) : [];
    list.unshift(fullRecord);
    localStorage.setItem(STORAGE_PREDICTIONS_KEY, JSON.stringify(list));
  } catch (e) {
    console.error('Failed to save prediction history', e);
  }

  return fullRecord;
}

export function getUserPredictions(userId: string): PredictionRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_PREDICTIONS_KEY);
    const list: PredictionRecord[] = raw ? JSON.parse(raw) : [];
    return list.filter((r) => r.userId === userId);
  } catch {
    return [];
  }
}

// User-Isolated Treatment Search History
export function saveUserTreatmentSearch(record: Omit<TreatmentSearchRecord, 'id' | 'searchDate'>): TreatmentSearchRecord {
  const fullRecord: TreatmentSearchRecord = {
    ...record,
    id: 'SRCH-' + Date.now().toString(36).toUpperCase(),
    searchDate: new Date().toLocaleString(),
  };

  try {
    const raw = localStorage.getItem(STORAGE_SEARCHES_KEY);
    const list: TreatmentSearchRecord[] = raw ? JSON.parse(raw) : [];
    list.unshift(fullRecord);
    localStorage.setItem(STORAGE_SEARCHES_KEY, JSON.stringify(list));
  } catch (e) {
    console.error('Failed to save search history', e);
  }

  return fullRecord;
}

export function getUserTreatmentSearches(userId: string): TreatmentSearchRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_SEARCHES_KEY);
    const list: TreatmentSearchRecord[] = raw ? JSON.parse(raw) : [];
    return list.filter((r) => r.userId === userId);
  } catch {
    return [];
  }
}
