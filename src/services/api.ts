import type {
  EligibilityResult,
  ExplainerResponse,
  Language,
  RuleClassification,
  SimulatorResult,
  TransparencyFeedbackItem,
  UserProfile,
  UserSegment,
} from '../types/yusr.ts';

// Strictly kept in JS memory (never localStorage or sessionStorage)
let inMemoryToken: string | null = null;

export function setSessionToken(token: string | null): void {
  inMemoryToken = token;
}

function buildHeaders(hasBody = false): Record<string, string> {
  const headers: Record<string, string> = {
    'X-Requested-With': 'YusrClient',
  };
  if (hasBody) {
    headers['Content-Type'] = 'application/json';
  }
  if (inMemoryToken) {
    headers['Authorization'] = `Bearer ${inMemoryToken}`;
  }
  return headers;
}

async function handleJson<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function fetchSession(): Promise<{ authenticated: boolean; profile: UserProfile | null }> {
  const res = await fetch('/api/auth/session', {
    method: 'GET',
    headers: buildHeaders(false),
    credentials: 'include',
  });
  const data = await handleJson<{ authenticated: boolean; token?: string; profile: UserProfile | null }>(res);
  if (data.token) {
    setSessionToken(data.token);
  }
  return { authenticated: data.authenticated, profile: data.profile };
}

export async function requestOtp(payload: {
  email: string;
  fullName?: string;
  segment: UserSegment;
  preferredLanguage: Language;
}): Promise<{
  success: boolean;
  email: string;
  expiresInSeconds: number;
  deliveryMode: 'email' | 'preview_sandbox';
  demoPreviewCode?: string;
}> {
  const res = await fetch('/api/auth/request-otp', {
    method: 'POST',
    headers: buildHeaders(true),
    body: JSON.stringify(payload),
  });
  return handleJson(res);
}

export async function verifyOtp(payload: {
  email: string;
  code: string;
}): Promise<{ success: boolean; token: string; profile: UserProfile }> {
  const res = await fetch('/api/auth/verify-otp', {
    method: 'POST',
    headers: buildHeaders(true),
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const data = await handleJson<{ success: boolean; token: string; profile: UserProfile }>(res);
  if (data.token) {
    setSessionToken(data.token);
  }
  return data;
}

export async function logoutSession(): Promise<void> {
  await fetch('/api/auth/logout', {
    method: 'POST',
    headers: buildHeaders(false),
    credentials: 'include',
  });
  setSessionToken(null);
}

export async function updateProfile(payload: {
  fullName: string;
  segment: UserSegment;
  preferredLanguage: Language;
}): Promise<UserProfile> {
  const res = await fetch('/api/profile', {
    method: 'PATCH',
    headers: buildHeaders(true),
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const data = await handleJson<{ profile: UserProfile }>(res);
  return data.profile;
}

export async function saveEligibilityRecord(payload: {
  titleAr: string;
  titleEn: string;
  result: EligibilityResult;
}): Promise<UserProfile> {
  const res = await fetch('/api/records/eligibility', {
    method: 'POST',
    headers: buildHeaders(true),
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const data = await handleJson<{ profile: UserProfile }>(res);
  return data.profile;
}

export async function deleteEligibilityRecord(id: string): Promise<UserProfile> {
  const res = await fetch(`/api/records/eligibility/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: buildHeaders(false),
    credentials: 'include',
  });
  const data = await handleJson<{ profile: UserProfile }>(res);
  return data.profile;
}

export async function saveSimulationRecord(payload: {
  labelAr: string;
  labelEn: string;
  result: SimulatorResult;
}): Promise<UserProfile> {
  const res = await fetch('/api/records/simulations', {
    method: 'POST',
    headers: buildHeaders(true),
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const data = await handleJson<{ profile: UserProfile }>(res);
  return data.profile;
}

export async function deleteSimulationRecord(id: string): Promise<UserProfile> {
  const res = await fetch(`/api/records/simulations/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: buildHeaders(false),
    credentials: 'include',
  });
  const data = await handleJson<{ profile: UserProfile }>(res);
  return data.profile;
}

export async function saveBookmarkRecord(payload: {
  ruleId: string;
  question: string;
  answer: string;
  sourceRef: string;
  classification: RuleClassification;
}): Promise<UserProfile> {
  const res = await fetch('/api/records/bookmarks', {
    method: 'POST',
    headers: buildHeaders(true),
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const data = await handleJson<{ profile: UserProfile }>(res);
  return data.profile;
}

export async function deleteBookmarkRecord(id: string): Promise<UserProfile> {
  const res = await fetch(`/api/records/bookmarks/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: buildHeaders(false),
    credentials: 'include',
  });
  const data = await handleJson<{ profile: UserProfile }>(res);
  return data.profile;
}

export async function addReminderRecord(payload: {
  title: string;
  dueDate: string;
}): Promise<UserProfile> {
  const res = await fetch('/api/records/reminders', {
    method: 'POST',
    headers: buildHeaders(true),
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  const data = await handleJson<{ profile: UserProfile }>(res);
  return data.profile;
}

export async function toggleReminderRecord(id: string, completed: boolean): Promise<UserProfile> {
  const res = await fetch(`/api/records/reminders/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: buildHeaders(true),
    credentials: 'include',
    body: JSON.stringify({ completed }),
  });
  const data = await handleJson<{ profile: UserProfile }>(res);
  return data.profile;
}

export async function deleteReminderRecord(id: string): Promise<UserProfile> {
  const res = await fetch(`/api/records/reminders/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: buildHeaders(false),
    credentials: 'include',
  });
  const data = await handleJson<{ profile: UserProfile }>(res);
  return data.profile;
}

export async function askExplainerApi(payload: {
  query: string;
  lang: Language;
}): Promise<ExplainerResponse> {
  const res = await fetch('/api/explainer/ask', {
    method: 'POST',
    headers: buildHeaders(true),
    body: JSON.stringify(payload),
  });
  return handleJson(res);
}

export async function fetchTransparencyOverview(): Promise<{
  verifiedRulesCount: number;
  registeredProfilesCount: number;
  savedChecksCount: number;
  savedSimulationsCount: number;
  feedback: TransparencyFeedbackItem[];
}> {
  const res = await fetch('/api/transparency/overview');
  return handleJson(res);
}

export async function submitTransparencyFeedback(payload: {
  rating: number;
  comment: string;
  segment: UserSegment;
}): Promise<{ success: boolean; feedback: TransparencyFeedbackItem[] }> {
  const res = await fetch('/api/transparency/feedback', {
    method: 'POST',
    headers: buildHeaders(true),
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  return handleJson(res);
}
